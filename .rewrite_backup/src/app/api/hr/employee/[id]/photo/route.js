import { NextResponse } from 'next/server';
import { writeFile, unlink, readFile } from 'fs/promises';
import path from 'path';
import { connectMongoDB } from "../../../../../../lib/mongodb";
import EmployeePhoto from '../../../../../../models/employeePhoto';
import { access } from 'fs/promises';

const uploadDir = path.join(process.cwd(), '/public/uploads/');

export async function GET(request, { params }) {
  const { id } = params;

  try {
    await connectMongoDB();
    const employeePhoto = await EmployeePhoto.findOne({ employeeId: id });
    
    if (employeePhoto) {
      const fileName = employeePhoto.fileName;
      const fileExtension = path.extname(fileName).toLowerCase();
      let contentType;

      switch (fileExtension) {
        case '.jpg':
        case '.jpeg':
          contentType = 'image/jpeg';
          break;
        case '.png':
          contentType = 'image/png';
          break;
        case '.gif':
          contentType = 'image/gif';
          break;
        default:
          contentType = 'application/octet-stream';
      }

      const filePath = path.join(uploadDir, fileName);
      
      try {
        const fileBuffer = await readFile(filePath);
        
        return new NextResponse(fileBuffer, {
          headers: {
            'Content-Type': contentType,
          },
        });
      } catch (fileError) {
        console.error('Error reading file:', fileError);
        return NextResponse.json({ error: 'Error reading file' }, { status: 500 });
      }
    } else {
      return NextResponse.json({ error: 'Photo not found' }, { status: 404 });
    }
  } catch (error) {
    console.error('Error fetching photo:', error);
    return NextResponse.json({ error: 'Error fetching photo' }, { status: 500 });
  }
}

export async function POST(request, { params }) {
  const { id } = params;

  try {
    const formData = await request.formData();
    const file = formData.get('file');

    if (!file) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
    }

    await connectMongoDB();

    // Check if there's an existing photo
    let employeePhoto = await EmployeePhoto.findOne({ employeeId: id });
    if (employeePhoto) {
      console.log('Existing photo found:', employeePhoto);
      // Delete the existing file
      const existingFilePath = path.join(uploadDir, employeePhoto.fileName);
      try {
        await unlink(existingFilePath);
        console.log('Existing file deleted:', existingFilePath);
      } catch (error) {
        console.error('Error deleting existing file:', error);
        // Continue even if file deletion fails
      }
    }

    const fileExtension = path.extname(file.name);
    const fileName = `${id}${fileExtension}`;
    const filePath = path.join(uploadDir, fileName);

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    await writeFile(filePath, buffer);
    console.log('New file written:', filePath);

    if (employeePhoto) {
      employeePhoto.fileName = fileName;
    } else {
      employeePhoto = new EmployeePhoto({
        employeeId: id,
        fileName: fileName,
      });
    }
    await employeePhoto.save();
    console.log('Employee photo saved to database:', employeePhoto);

    return NextResponse.json({ 
      message: 'Photo uploaded successfully',
      fileName: fileName,
      imageUrl: `/uploads/${fileName}`
    });
  } catch (error) {
    console.error('Error uploading photo:', error);
    return NextResponse.json({ error: 'Error uploading photo', details: error.message }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  const { id } = params;

  try {
    await connectMongoDB();
    const employeePhoto = await EmployeePhoto.findOne({ employeeId: id });

    if (employeePhoto) {
      const filePath = path.join(uploadDir, employeePhoto.fileName);

      try {
        // Check if file exists before attempting to delete
        await access(filePath);
        await unlink(filePath);
        console.log('File deleted:', filePath);
      } catch (fileError) {
        console.error('Error deleting file:', fileError);
        // Continue even if file deletion fails
      }

      // Remove the database entry
      await EmployeePhoto.deleteOne({ employeeId: id });
      console.log('Employee photo removed from database');

      return NextResponse.json({ message: 'Photo deleted successfully' });
    } else {
      return NextResponse.json({ error: 'Photo not found' }, { status: 404 });
    }
  } catch (error) {
    console.error('Error deleting photo:', error);
    return NextResponse.json({ error: 'Error deleting photo', details: error.message }, { status: 500 });
  }
}
