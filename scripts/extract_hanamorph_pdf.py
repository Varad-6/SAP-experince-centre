import sys
import os

try:
    import pypdf
except ImportError:
    import subprocess
    subprocess.run([sys.executable, "-m", "pip", "install", "pypdf", "pdfplumber"])
    import pypdf

pdf_path = os.path.join(os.getcwd(), "Migration", "HanaMorph – Technical Architecture & Operations Document.pdf")
reader = pypdf.PdfReader(pdf_path)

out_text_path = os.path.join(os.getcwd(), "temp_inspect", "hanamorph_text.txt")
os.makedirs(os.path.dirname(out_text_path), exist_ok=True)

full_text = []
print(f"Total pages: {len(reader.pages)}")

for idx, page in enumerate(reader.pages):
    txt = page.extract_text() or ""
    full_text.append(f"\n--- PAGE {idx + 1} ---\n{txt}")
    print(f"Page {idx + 1}: {len(txt)} chars")

with open(out_text_path, "w", encoding="utf-8") as f:
    f.write("\n".join(full_text))

print(f"Extracted all text to {out_text_path}")
