const fs = require('fs');
const path = require('path');

function processFile(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');
  let changed = false;

  const apiRegex = /from\s+['"](?:\.\.\/)+api\/axios['"]/g;
  if (apiRegex.test(content) || content.includes('../api/axios')) {
    content = content.replace(/from\s+['"](?:\.\.\/)*api\/axios['"]/g, "from '@/api/axios'");
    content = content.replace(/from\s+['"]\.\/api\/axios['"]/g, "from '@/api/axios'");
    content = content.replace(/from\s+['"]\.\.\/\.\.\/api\/axios['"]/g, "from '@/api/axios'");
    changed = true;
  }

  const contextRegex = /from\s+['"](?:\.\.\/)+context\/AuthContext['"]/g;
  if (contextRegex.test(content) || content.includes('../context/AuthContext')) {
    content = content.replace(/from\s+['"](?:\.\.\/)*context\/AuthContext['"]/g, "from '@/context/AuthContext'");
    content = content.replace(/from\s+['"]\.\/context\/AuthContext['"]/g, "from '@/context/AuthContext'");
    content = content.replace(/from\s+['"]\.\.\/\.\.\/context\/AuthContext['"]/g, "from '@/context/AuthContext'");
    changed = true;
  }
  
  if (content.includes('../components/')) {
    content = content.replace(/from\s+['"](?:\.\.\/)*components\/([^'"]+)['"]/g, "from '@/components/$1'");
    changed = true;
  }

  if (changed) {
    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`Updated imports in ${filePath}`);
  }
}

function walk(dir) {
  fs.readdirSync(dir).forEach(file => {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      walk(fullPath);
    } else if (fullPath.endsWith('.jsx') || fullPath.endsWith('.js')) {
      processFile(fullPath);
    }
  });
}

walk(path.join(__dirname, 'src'));
