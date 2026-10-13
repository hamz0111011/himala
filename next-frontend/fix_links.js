const fs = require('fs');
const path = require('path');

function processFile(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');
  let changed = false;

  // Replace <Link to="..."> with <Link href="...">
  if (content.includes('to=')) {
    const newContent = content.replace(/<Link([^>]*)to=(['"{][^>]*?)>/g, '<Link$1href=$2>');
    if (newContent !== content) {
      content = newContent;
      changed = true;
    }
  }

  // Replace navigate(...) with navigate.push(...)
  // We renamed useNavigate to useRouter, so const navigate = useRouter(); is common.
  if (content.includes('navigate(')) {
    const newContent = content.replace(/navigate\(([^)]+)\)/g, 'navigate.push($1)');
    if (newContent !== content) {
      content = newContent;
      changed = true;
    }
  }

  // In Next.js, useRouter comes from 'next/navigation' (already done), usePathname is needed
  // Replace useLocation() with usePathname()
  if (content.includes('useLocation')) {
    let newContent = content.replace(/useLocation/g, 'usePathname');
    newContent = newContent.replace(/location\.pathname/g, 'pathname');
    newContent = newContent.replace(/const location = usePathname\(\);/, 'const pathname = usePathname();');
    if (newContent !== content) {
      content = newContent;
      changed = true;
    }
  }

  if (changed) {
    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`Updated Links/Router in ${filePath}`);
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
