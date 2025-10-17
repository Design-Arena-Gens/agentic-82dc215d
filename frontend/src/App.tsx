import { useState, useEffect, useCallback } from 'react'
import { Upload, FolderPlus, Search, Download, Trash2, Folder, Video, Image as ImageIcon, FileText } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { toast } from 'sonner'
import { Toaster } from '@/components/ui/sonner'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000'

interface FileItem {
  id: string
  name: string
  size: number
  type: string
  folder_id: string
  created_at: string
  updated_at: string
}

interface FolderItem {
  id: string
  name: string
  parent_id: string
  created_at: string
  type: string
}

function App() {
  const [files, setFiles] = useState<FileItem[]>([])
  const [folders, setFolders] = useState<FolderItem[]>([])
  const [currentFolderId, setCurrentFolderId] = useState('root')
  const [searchQuery, setSearchQuery] = useState('')
  const [uploading, setUploading] = useState(false)
  const [newFolderName, setNewFolderName] = useState('')
  const [isCreateFolderOpen, setIsCreateFolderOpen] = useState(false)

  const loadFiles = useCallback(async (folderId: string) => {
    try {
      const response = await fetch(`${API_URL}/api/files?folder_id=${folderId}`)
      const data = await response.json()
      setFiles(data.files)
      setFolders(data.folders)
    } catch (error) {
      console.error('Error loading files:', error)
      toast.error('Failed to load files')
    }
  }, [])

  useEffect(() => {
    loadFiles(currentFolderId)
  }, [currentFolderId, loadFiles])

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = event.target.files
    if (!selectedFiles || selectedFiles.length === 0) return

    setUploading(true)
    
    for (let i = 0; i < selectedFiles.length; i++) {
      const file = selectedFiles[i]
      const formData = new FormData()
      formData.append('file', file)
      formData.append('folder_id', currentFolderId)

      try {
        const response = await fetch(`${API_URL}/api/upload`, {
          method: 'POST',
          body: formData,
        })
        
        if (response.ok) {
          toast.success(`${file.name} uploaded successfully`)
        } else {
          toast.error(`Failed to upload ${file.name}`)
        }
      } catch (error) {
        console.error('Error uploading file:', error)
        toast.error(`Error uploading ${file.name}`)
      }
    }

    setUploading(false)
    loadFiles(currentFolderId)
    event.target.value = ''
  }

  const handleDownload = async (fileId: string, fileName: string) => {
    try {
      const response = await fetch(`${API_URL}/api/files/${fileId}`)
      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = fileName
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
      toast.success('Download started')
    } catch (error) {
      console.error('Error downloading file:', error)
      toast.error('Failed to download file')
    }
  }

  const handleDeleteFile = async (fileId: string) => {
    try {
      const response = await fetch(`${API_URL}/api/files/${fileId}`, {
        method: 'DELETE',
      })
      
      if (response.ok) {
        toast.success('File deleted successfully')
        loadFiles(currentFolderId)
      } else {
        toast.error('Failed to delete file')
      }
    } catch (error) {
      console.error('Error deleting file:', error)
      toast.error('Error deleting file')
    }
  }

  const handleCreateFolder = async () => {
    if (!newFolderName.trim()) return

    const formData = new FormData()
    formData.append('name', newFolderName)
    formData.append('parent_id', currentFolderId)

    try {
      const response = await fetch(`${API_URL}/api/folders`, {
        method: 'POST',
        body: formData,
      })
      
      if (response.ok) {
        toast.success('Folder created successfully')
        setNewFolderName('')
        setIsCreateFolderOpen(false)
        loadFiles(currentFolderId)
      } else {
        toast.error('Failed to create folder')
      }
    } catch (error) {
      console.error('Error creating folder:', error)
      toast.error('Error creating folder')
    }
  }

  const handleDeleteFolder = async (folderId: string) => {
    try {
      const response = await fetch(`${API_URL}/api/folders/${folderId}`, {
        method: 'DELETE',
      })
      
      if (response.ok) {
        toast.success('Folder deleted successfully')
        loadFiles(currentFolderId)
      } else {
        toast.error('Failed to delete folder')
      }
    } catch (error) {
      console.error('Error deleting folder:', error)
      toast.error('Error deleting folder')
    }
  }

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      loadFiles(currentFolderId)
      return
    }

    try {
      const response = await fetch(`${API_URL}/api/search?query=${encodeURIComponent(searchQuery)}`)
      const data = await response.json()
      setFiles(data.files)
      setFolders([])
    } catch (error) {
      console.error('Error searching files:', error)
      toast.error('Error searching files')
    }
  }

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i]
  }

  const getFileIcon = (type: string) => {
    if (type.startsWith('video/')) return <Video className="w-8 h-8 text-purple-500" />
    if (type.startsWith('image/')) return <ImageIcon className="w-8 h-8 text-blue-500" />
    return <FileText className="w-8 h-8 text-gray-500" />
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <Toaster />
      
      <header className="bg-white border-b border-slate-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="bg-gradient-to-br from-blue-500 to-purple-600 p-2 rounded-lg">
                <Folder className="w-6 h-6 text-white" />
              </div>
              <h1 className="text-2xl font-bold text-slate-900">Air.inc</h1>
              <span className="text-sm text-slate-500">Brand Asset Manager</span>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6 flex flex-col sm:flex-row gap-4">
          <div className="flex-1 flex gap-2">
            <Input
              placeholder="Search files..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              className="flex-1"
            />
            <Button onClick={handleSearch} variant="outline" size="icon">
              <Search className="w-4 h-4" />
            </Button>
          </div>
          
          <div className="flex gap-2">
            <Dialog open={isCreateFolderOpen} onOpenChange={setIsCreateFolderOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" className="gap-2">
                  <FolderPlus className="w-4 h-4" />
                  New Folder
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Create New Folder</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 pt-4">
                  <div className="space-y-2">
                    <Label htmlFor="folder-name">Folder Name</Label>
                    <Input
                      id="folder-name"
                      value={newFolderName}
                      onChange={(e) => setNewFolderName(e.target.value)}
                      placeholder="Enter folder name"
                      onKeyPress={(e) => e.key === 'Enter' && handleCreateFolder()}
                    />
                  </div>
                  <Button onClick={handleCreateFolder} className="w-full">
                    Create Folder
                  </Button>
                </div>
              </DialogContent>
            </Dialog>

            <Button
              className="gap-2 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700"
              disabled={uploading}
              onClick={() => document.getElementById('file-upload')?.click()}
            >
              <Upload className="w-4 h-4" />
              {uploading ? 'Uploading...' : 'Upload Files'}
            </Button>
            <input
              id="file-upload"
              type="file"
              multiple
              onChange={handleFileUpload}
              className="hidden"
            />
          </div>
        </div>

        {currentFolderId !== 'root' && (
          <Button
            variant="ghost"
            className="mb-4"
            onClick={() => setCurrentFolderId('root')}
          >
            ← Back to My Files
          </Button>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {folders.map((folder) => (
            <Card
              key={folder.id}
              className="hover:shadow-lg transition-shadow cursor-pointer group"
            >
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-3">
                  <div
                    className="flex items-center space-x-3 flex-1"
                    onClick={() => setCurrentFolderId(folder.id)}
                  >
                    <Folder className="w-8 h-8 text-yellow-500 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-slate-900 truncate">{folder.name}</p>
                      <p className="text-xs text-slate-500">
                        {new Date(folder.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="opacity-0 group-hover:opacity-100 transition-opacity"
                    onClick={(e) => {
                      e.stopPropagation()
                      handleDeleteFolder(folder.id)
                    }}
                  >
                    <Trash2 className="w-4 h-4 text-red-500" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}

          {files.map((file) => (
            <Card key={file.id} className="hover:shadow-lg transition-shadow group">
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center space-x-3 flex-1 min-w-0">
                    {getFileIcon(file.type)}
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-slate-900 truncate">{file.name}</p>
                      <p className="text-xs text-slate-500">{formatFileSize(file.size)}</p>
                    </div>
                  </div>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDownload(file.id, file.name)}
                    >
                      <Download className="w-4 h-4 text-blue-500" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDeleteFile(file.id)}
                    >
                      <Trash2 className="w-4 h-4 text-red-500" />
                    </Button>
                  </div>
                </div>
                <div className="text-xs text-slate-400">
                  {new Date(file.created_at).toLocaleDateString()}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {files.length === 0 && folders.length === 0 && (
          <div className="text-center py-12">
            <div className="bg-gradient-to-br from-blue-500 to-purple-600 p-4 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center">
              <Folder className="w-8 h-8 text-white" />
            </div>
            <h3 className="text-lg font-medium text-slate-900 mb-2">No files yet</h3>
            <p className="text-slate-500 mb-4">Upload your first brand assets to get started</p>
            <Button
              className="gap-2 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700"
              onClick={() => document.getElementById('file-upload')?.click()}
            >
              <Upload className="w-4 h-4" />
              Upload Files
            </Button>
          </div>
        )}
      </main>
    </div>
  )
}

export default App
