import React, { useState, useEffect } from 'react';
import axios from 'axios';

interface SafeImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src: string;
}

export function SafeImage({ src, ...props }: SafeImageProps) {
  const [imageSrc, setImageSrc] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<boolean>(false);

  useEffect(() => {
    if (!src) {
      setError(true);
      setLoading(false);
      return;
    }

    // If it's already a data URL or blob URL, use it directly
    if (src.startsWith('data:') || src.startsWith('blob:')) {
      setImageSrc(src);
      setLoading(false);
      return;
    }

    let isMounted = true;
    let objectUrl = '';

    const fetchImage = async () => {
      try {
        setLoading(true);
        setError(false);

        // Fetch image as blob with ngrok skip header
        const response = await axios.get(src, {
          responseType: 'blob',
          headers: {
            'ngrok-skip-browser-warning': 'true',
          },
        });

        if (isMounted) {
          const blob = response.data;
          objectUrl = URL.createObjectURL(blob);
          setImageSrc(objectUrl);
          setLoading(false);
        }
      } catch (err) {
        console.error('Failed to load secure image:', err);
        if (isMounted) {
          setError(true);
          setLoading(false);
        }
      }
    };

    fetchImage();

    return () => {
      isMounted = false;
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [src]);

  if (loading) {
    return (
      <div className={`animate-pulse bg-slate-200 rounded-lg ${props.className || ''}`} style={props.style}>
        <div className="w-full h-full" />
      </div>
    );
  }

  if (error) {
    if (props.onError) {
      // Call custom onError
      const dummyEvent = {} as React.SyntheticEvent<HTMLImageElement, Event>;
      props.onError(dummyEvent);
      return null;
    }
    return (
      <div className={`flex items-center justify-center bg-slate-100 text-slate-400 rounded-lg ${props.className || ''}`} style={props.style}>
        <span className="text-xs">⚠️</span>
      </div>
    );
  }

  // Omit onError from props as we already handle it
  const { onError, ...restProps } = props;

  return <img src={imageSrc} {...restProps} />;
}
