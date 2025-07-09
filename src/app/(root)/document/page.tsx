import FileSystemComponent from '@/components/fileSystem/FileSystemComponent'
import React from 'react'
import { getCurrentUser } from '@/lib/getCurrentUser'
import mongoose from 'mongoose'
import fs from 'fs'
import path from 'path'

const page = async () => {
  const currentUser = await getCurrentUser()
  const userId = currentUser._id.toString()
  
  // Define the path to the user's directory
  const userDirPath = path.join(process.cwd(), 'public', 'filesystem', userId)
  
  // Check if directory exists, if not create it
  try {
    if (!fs.existsSync(userDirPath)) {
      fs.mkdirSync(userDirPath, { recursive: true })
      console.log(`Created directory for user: ${userId}`)
    }
  } catch (error) {
    console.error('Error creating directory:', error)
  }
  
  return (
    <FileSystemComponent id={userId}/>
  )
}

export default page