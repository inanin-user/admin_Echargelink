import FileSystemComponent from '@/components/fileSystem/FileSystemComponent'
import React from 'react'
import { getCurrentUser } from '@/lib/getCurrentUser'
import path from 'path'

const page = async () => {
  const currentUser = await getCurrentUser()
  const userId = currentUser._id.toString()
  const userDirPath = path.join(process.cwd(), 'public', 'filesystem', userId)
  // Directory creation handled server‑side; no fs import needed in client component
  return <FileSystemComponent id={userId} />
}

export default page
