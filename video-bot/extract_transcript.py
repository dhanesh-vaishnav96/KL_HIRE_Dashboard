import sys
import os
import fitz # PyMuPDF
import docx

def extract_txt(file_path):
    with open(file_path, 'r', encoding='utf-8', errors='ignore') as f:
        return f.read()

def extract_pdf(file_path):
    text = ""
    with fitz.open(file_path) as doc:
        for page in doc:
            text += page.get_text()
    return text

def extract_docx(file_path):
    doc = docx.Document(file_path)
    text = []
    for para in doc.paragraphs:
        text.append(para.text)
    return "\n".join(text)

def main():
    if len(sys.argv) < 2:
        print("Usage: python extract_transcript.py <file_path>", file=sys.stderr)
        sys.exit(1)
    
    file_path = sys.argv[1]
    if not os.path.exists(file_path):
        print(f"Error: File not found: {file_path}", file=sys.stderr)
        sys.exit(1)
        
    ext = os.path.splitext(file_path)[1].lower()
    try:
        if ext == '.pdf':
            text = extract_pdf(file_path)
        elif ext == '.docx':
            text = extract_docx(file_path)
        elif ext == '.txt':
            text = extract_txt(file_path)
        else:
            # Fallback to txt reading
            text = extract_txt(file_path)
            
        print(text)
    except Exception as e:
        print(f"Error extracting text: {str(e)}", file=sys.stderr)
        sys.exit(1)

if __name__ == '__main__':
    main()
