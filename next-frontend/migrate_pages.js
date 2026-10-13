const fs = require('fs');
const path = require('path');

function processFile(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');
  let changed = false;

  // Add 'use client' if not present
  if (!content.startsWith("'use client';") && !content.startsWith('"use client";')) {
    content = "'use client';\n" + content;
    changed = true;
  }

  // Replace Link import
  if (content.includes("from 'react-router-dom'")) {
    content = content.replace(/import\s+\{([^}]*Link[^}]*)\}\s+from\s+['"]react-router-dom['"];?/g, (match, p1) => {
      // If there are other imports, we should split them, but typically it's just Link or Link, useNavigate
      return `import Link from 'next/link';\nimport { ${p1.replace(/Link,?\s*/, '')} } from 'react-router-dom';`;
    });
    
    // Replace useNavigate with useRouter
    content = content.replace(/useNavigate/g, 'useRouter');
    // Replace react-router-dom with next/navigation for hooks
    content = content.replace(/import\s+\{([^}]*)\}\s+from\s+['"]react-router-dom['"];?/g, "import { $1 } from 'next/navigation';");
    
    changed = true;
  }

  // Clean up empty imports
  content = content.replace(/import\s+\{\s*\}\s+from\s+['"][^'"]+['"];?\n?/g, '');

  // Next.js useParams works slightly differently (returns a promise in Next 15, but usually ok as sync object in Next 13/14 client components)
  // For params.slug, in Next.js App Router, page receives `params` as a prop!
  // But wait, `useParams` from `next/navigation` works exactly like react-router-dom!
  
  if (changed) {
    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`Updated ${filePath}`);
  }
}

function walk(dir) {
  fs.readdirSync(dir).forEach(file => {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      walk(fullPath);
    } else if (fullPath.endsWith('.jsx')) {
      processFile(fullPath);
    }
  });
}

walk(path.join(__dirname, 'src/app'));
