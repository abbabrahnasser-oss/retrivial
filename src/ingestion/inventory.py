

#import des outils 

from pathlib import Path  
from collections import defaultdict 

RACINE = Path(__file__).resolve().parents[2]   # depuis src/ingestion/xxx.py → racine du projet
dossier_source = RACINE / "data" / "raw"


compteur = defaultdict( lambda : 
                       {"pdf" : 0,
                        "docx" : 0,
                        })

files_unknown = []  # Liste pour stocker les fichiers avec des extensions inconnues
                       
for categories in sorted(dossier_source.iterdir()):

    if not categories.is_dir():
        continue

    for file in categories.iterdir():
        extension = file.suffix.lower()  # Récupère l'extension du fichier en minuscules

        if extension == ".pdf" :
            compteur [categories.name]["pdf"] += 1

        elif extension == ".docx" : 
            compteur [categories.name]["docx"] += 1

        elif extension == ".doc" :
            files_unknown.append(str(file))  # Ajoute le fichier à la liste des fichiers inconnus

print()
print(
     f"{'categories '} |  {'pdf'} |  {'docx'} "
)
print("-" * 40)


total_pdf = 0
total_docx = 0

for categories, stats in compteur.items():

    total = stats["pdf"] + stats["docx"]
    total_pdf += stats["pdf"]
    total_docx += stats["docx"]

    print(
        f"{categories:<15} |  {stats['pdf']:<5} |  {stats['docx']:<5} "
    )

print("-" * 40)
print(
    f"{'Total':<15} |  {total_pdf:<5} |  {total_docx:<5} "
)


print("--" *50)

if files_unknown:
    print("Fichiers avec des extensions inconnues :")
    for file in files_unknown:
        print(file)

print()