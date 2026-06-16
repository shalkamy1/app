import { useState, useCallback } from 'react';

// ─── Rule Types ──────────────────────────────────────────────────────────────

export type ValidationRule<T = string> =
    | { type: 'required'; message?: string }
    | { type: 'minLength'; value: number; message?: string }
    | { type: 'maxLength'; value: number; message?: string }
    | { type: 'pattern'; value: RegExp; message: string }
    | { type: 'min'; value: number; message?: string }
    | { type: 'max'; value: number; message?: string }
    | { type: 'email'; message?: string }
    | { type: 'custom'; validate: (val: T, form?: any) => string | null };

export type ValidationSchema<T extends Record<string, any>> = {
    [K in keyof T]?: ValidationRule<T[K]>[];
};

// ─── Hook ────────────────────────────────────────────────────────────────────

export function useFormValidation<T extends Record<string, any>>(
    schema: ValidationSchema<T>
) {
    const [errors, setErrors] = useState<Partial<Record<keyof T, string>>>({});
    const [touched, setTouched] = useState<Set<keyof T>>(new Set());

    /** Validate a single field's value. Returns error message or null. */
    const validateField = useCallback(
        (field: keyof T, value: any, formData?: T): string | null => {
            const rules = schema[field];
            if (!rules) return null;

            for (const rule of rules) {
                switch (rule.type) {
                    case 'required': {
                        const empty =
                            value === null ||
                            value === undefined ||
                            value === '' ||
                            value === 0 ||
                            (Array.isArray(value) && value.length === 0);
                        if (empty)
                            return rule.message ?? 'This field is required.';
                        break;
                    }
                    case 'minLength': {
                        if (typeof value === 'string' && value.length < rule.value)
                            return (
                                rule.message ??
                                `Must be at least ${rule.value} characters.`
                            );
                        break;
                    }
                    case 'maxLength': {
                        if (typeof value === 'string' && value.length > rule.value)
                            return (
                                rule.message ??
                                `Must not exceed ${rule.value} characters.`
                            );
                        break;
                    }
                    case 'pattern': {
                        if (typeof value === 'string' && value && !rule.value.test(value))
                            return rule.message;
                        break;
                    }
                    case 'min': {
                        const num = typeof value === 'string' ? parseFloat(value) : value;
                        if (!isNaN(num) && num < rule.value)
                            return rule.message ?? `Minimum value is ${rule.value}.`;
                        break;
                    }
                    case 'max': {
                        const num = typeof value === 'string' ? parseFloat(value) : value;
                        if (!isNaN(num) && num > rule.value)
                            return rule.message ?? `Maximum value is ${rule.value}.`;
                        break;
                    }
                    case 'email': {
                        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                        if (typeof value === 'string' && value && !emailRegex.test(value))
                            return rule.message ?? 'Please enter a valid email address.';
                        break;
                    }
                    case 'custom': {
                        const msg = rule.validate(value, formData);
                        if (msg) return msg;
                        break;
                    }
                }
            }
            return null;
        },
        [schema]
    );

    /**
     * Validate all fields in the form.
     * Returns true if there are no errors, false otherwise.
     */
    const validate = useCallback(
        (formData: T): boolean => {
            const newErrors: Partial<Record<keyof T, string>> = {};
            let isValid = true;

            for (const field of Object.keys(schema) as (keyof T)[]) {
                const error = validateField(field, formData[field], formData);
                if (error) {
                    newErrors[field] = error;
                    isValid = false;
                }
            }

            setErrors(newErrors);
            // Mark all fields as touched after a submit attempt
            setTouched(new Set(Object.keys(schema) as (keyof T)[]));
            return isValid;
        },
        [schema, validateField]
    );

    /** Clear the error for a specific field (call onChange). */
    const clearError = useCallback((field: keyof T) => {
        setErrors(prev => {
            const next = { ...prev };
            delete next[field];
            return next;
        });
    }, []);

    /** Touch a field and validate it immediately (call onBlur). */
    const touchField = useCallback(
        (field: keyof T, value: any, formData?: T) => {
            setTouched(prev => new Set([...prev, field]));
            const error = validateField(field, value, formData);
            setErrors(prev => ({
                ...prev,
                [field]: error ?? undefined,
            }));
        },
        [validateField]
    );

    /** Reset all errors and touched state. */
    const resetErrors = useCallback(() => {
        setErrors({});
        setTouched(new Set());
    }, []);

    /** Helper: get the CSS classes for an input that has/hasn't an error. */
    const inputClass = useCallback(
        (
            field: keyof T,
            base = 'w-full px-3 py-2 border rounded-lg text-sm focus:ring-1 outline-none transition-all'
        ) => {
            const hasError = !!errors[field];
            return `${base} ${
                hasError
                    ? 'border-red-400 focus:border-red-500 focus:ring-red-200 bg-red-50/30'
                    : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-200'
            }`;
        },
        [errors]
    );

    return {
        errors,
        touched,
        validate,
        clearError,
        touchField,
        resetErrors,
        inputClass,
    };
}
