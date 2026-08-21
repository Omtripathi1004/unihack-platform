import uvicorn

if __name__ == "__main__":
    print("================================================================")
    print("  OMNICATALOG AI - ENTERPRISE B2B COMMERCE INTELLIGENCE PLATFORM")
    print("  Starting server at http://localhost:8000")
    print("================================================================")
    uvicorn.run("app.main:app", host="127.0.0.1", port=8000, reload=True)
