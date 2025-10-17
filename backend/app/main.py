from fastapi import FastAPI, UploadFile, File, HTTPException, Form
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from typing import List, Optional
from datetime import datetime
import io
import uuid

app = FastAPI()

# Disable CORS. Do not remove this for full-stack development.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

files_db = {}
folders_db = {
    "root": {
        "id": "root",
        "name": "My Files",
        "parent_id": None,
        "created_at": datetime.now().isoformat(),
        "type": "folder"
    }
}

@app.get("/healthz")
async def healthz():
    return {"status": "ok"}

@app.get("/api/files")
async def get_files(folder_id: str = "root"):
    files = [f for f in files_db.values() if f["folder_id"] == folder_id]
    folders = [f for f in folders_db.values() if f.get("parent_id") == folder_id and f["id"] != folder_id]
    return {"files": files, "folders": folders}

@app.post("/api/upload")
async def upload_file(
    file: UploadFile = File(...),
    folder_id: str = Form("root")
):
    file_id = str(uuid.uuid4())
    content = await file.read()
    
    file_data = {
        "id": file_id,
        "name": file.filename,
        "size": len(content),
        "type": file.content_type,
        "folder_id": folder_id,
        "content": content,
        "created_at": datetime.now().isoformat(),
        "updated_at": datetime.now().isoformat()
    }
    
    files_db[file_id] = file_data
    
    return {
        "id": file_id,
        "name": file.filename,
        "size": len(content),
        "type": file.content_type,
        "folder_id": folder_id,
        "created_at": file_data["created_at"],
        "updated_at": file_data["updated_at"]
    }

@app.get("/api/files/{file_id}")
async def get_file(file_id: str):
    if file_id not in files_db:
        raise HTTPException(status_code=404, detail="File not found")
    
    file_data = files_db[file_id]
    return StreamingResponse(
        io.BytesIO(file_data["content"]),
        media_type=file_data["type"],
        headers={"Content-Disposition": f'attachment; filename="{file_data["name"]}"'}
    )

@app.delete("/api/files/{file_id}")
async def delete_file(file_id: str):
    if file_id not in files_db:
        raise HTTPException(status_code=404, detail="File not found")
    
    del files_db[file_id]
    return {"message": "File deleted successfully"}

@app.post("/api/folders")
async def create_folder(name: str = Form(...), parent_id: str = Form("root")):
    folder_id = str(uuid.uuid4())
    folder_data = {
        "id": folder_id,
        "name": name,
        "parent_id": parent_id,
        "created_at": datetime.now().isoformat(),
        "type": "folder"
    }
    folders_db[folder_id] = folder_data
    return folder_data

@app.delete("/api/folders/{folder_id}")
async def delete_folder(folder_id: str):
    if folder_id == "root":
        raise HTTPException(status_code=400, detail="Cannot delete root folder")
    if folder_id not in folders_db:
        raise HTTPException(status_code=404, detail="Folder not found")
    
    files_in_folder = [f for f in files_db.values() if f["folder_id"] == folder_id]
    for file_data in files_in_folder:
        del files_db[file_data["id"]]
    
    subfolders = [f for f in folders_db.values() if f.get("parent_id") == folder_id]
    for subfolder in subfolders:
        del folders_db[subfolder["id"]]
    
    del folders_db[folder_id]
    return {"message": "Folder deleted successfully"}

@app.get("/api/search")
async def search_files(query: str):
    matching_files = [
        f for f in files_db.values() 
        if query.lower() in f["name"].lower()
    ]
    return {"files": matching_files}
