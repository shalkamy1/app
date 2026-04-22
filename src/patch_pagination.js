const fs = require('fs');
const path = require('path');

const dir = 'd:\\\\ERU\\\\lev4 sem1\\\\graduiton project\\\\edusphere fronend\\\\admin kimi\\\\app\\\\src\\\\features';

function walk(currentDir) {
    let results = [];
    const list = fs.readdirSync(currentDir);
    list.forEach((file) => {
        file = path.join(currentDir, file);
        const stat = fs.statSync(file);
        if (stat && stat.isDirectory()) {
            results = results.concat(walk(file));
        } else {
            if (file.endsWith('List.tsx') || file.endsWith('Catalog.tsx') || file.endsWith('Management.tsx')) {
                results.push(file);
            }
        }
    });
    return results;
}

const files = walk(dir);

files.forEach(filepath => {
    if (filepath.includes('StudentsList.tsx')) return;
    
    let content = fs.readFileSync(filepath, 'utf8');
    if (content.includes('DataPagination')) return;
    
    // Add import
    content = content.replace(/(import .*?;\r?\n)(?!(import|\/\/))/, `$1import { DataPagination } from '@/components/ui/DataPagination';\n`);
    
    // Add state
    const stateInjection = `
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;
`;
    if (!content.includes('const [currentPage')) {
        content = content.replace(/(const \[[a-zA-Z0-9_]+, set[a-zA-Z0-9_]+\] = useState.*?;)/, `$1\n${stateInjection}`);
    }

    // Add useEffect
    const useEffectInjection = `
    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm]);
`;
    if (!content.includes('setCurrentPage(1);')) {
        content = content.replace(/(const filtered = [^;]+;)/, `$1\n${useEffectInjection}`);
    }

    // Replace map
    content = content.replace(/filtered\.map\(\(/g, 'filtered.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage).map((');

    // Replace footer
    const footerRegex = /<div className="px-6 py-4 border-t border-slate-200 flex items-center justify-between bg-white text-sm text-slate-500">\s*<div>Showing <span className="font-medium text-slate-800">\{filtered\.length\}<\/span>([^<]+)<\/div>\s*<\/div>/g;
    
    const paginationFooter = `<DataPagination
                    currentPage={currentPage}
                    totalPages={Math.ceil(filtered.length / itemsPerPage)}
                    totalItems={filtered.length}
                    itemsPerPage={itemsPerPage}
                    onPageChange={setCurrentPage}
                />`;
                
    content = content.replace(footerRegex, paginationFooter);
    
    fs.writeFileSync(filepath, content, 'utf8');
    console.log('Updated ' + filepath);
});
