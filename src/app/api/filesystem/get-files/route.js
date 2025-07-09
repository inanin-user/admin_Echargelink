// import { NextResponse } from "next/server";
// import { getCurrentUser } from "../../../../lib/getCurrentUser";
// import fs from 'fs';
// import path from 'path';

// export async function POST(req) {
//   try {
//     const currentUser = await getCurrentUser();
//     const { path: relativePath } = await req.json();
    
//     // Construct the full path by joining the base path with the relative path
//     const basePath = path.join(process.cwd(), 'public', 'filesystem', currentUser._id.toString());
//     const fullPath = path.join(basePath, relativePath);

//     // Security check to prevent directory traversal
//     if (!fullPath.startsWith(basePath)) {
//       return NextResponse.json(
//         { error: "Invalid path" },
//         { status: 403 }
//       );
//     }

//     // Read directory contents
//     const files = fs.readdirSync(fullPath);
    
//     // Get file information for each item
//     const fileInfo = files.map(file => {
//       const filePath = path.join(fullPath, file);
//       const stats = fs.statSync(filePath);
      
//       // Calculate relative path from user's root
//       const relativePath = path.relative(basePath, filePath);
      
//       return {
//         name: file,
//         isDirectory: stats.isDirectory(),
//         size: stats.size,
//         path: relativePath.replace(/\\/g, '/') // Convert Windows path separators to forward slashes
//       };
//     });

//     return NextResponse.json(fileInfo);
    
//   } catch (err) {
//     console.error('Error reading directory:', err);
//     return NextResponse.json(
//       { error: "Failed to read directory" },
//       { status: 500 }
//     );
//   }
// }
import { NextResponse } from "next/server";
import { getCurrentUser } from "../../../../lib/getCurrentUser";
import fs from 'fs';
import path from 'path';

export async function POST(req) {
  try {
    const currentUser = await getCurrentUser();
    const { path: relativePath } = await req.json();
    
    const basePath = path.join(process.cwd(), 'public', 'filesystem', currentUser._id.toString());
    const fullPath = path.join(basePath, relativePath);

    if (!fullPath.startsWith(basePath)) {
      return NextResponse.json(
        { error: "Invalid path" },
        { status: 403 }
      );
    }

    const files = fs.readdirSync(fullPath);
    
    const fileInfo = files.map(file => {
      const filePath = path.join(fullPath, file);
      const stats = fs.statSync(filePath);
      const relativePath = path.relative(basePath, filePath);
      
      return {
        name: file,
        isDirectory: stats.isDirectory(),
        size: stats.size,
        path: relativePath.replace(/\\/g, '/'),
        lastModified: stats.mtime, // Added last modified time
        createdAt: stats.birthtime // Added creation time (if available)
      };
    });

    // Sort files: directories first, then by name
    fileInfo.sort((a, b) => {
      if (a.isDirectory && !b.isDirectory) return -1;
      if (!a.isDirectory && b.isDirectory) return 1;
      return a.name.localeCompare(b.name);
    });

    return NextResponse.json(fileInfo);
    
  } catch (err) {
    console.error('Error reading directory:', err);
    return NextResponse.json(
      { error: "Failed to read directory" },
      { status: 500 }
    );
  }
}