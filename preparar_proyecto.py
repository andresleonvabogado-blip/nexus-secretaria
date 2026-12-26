"""Prepara una copia editable sin conexión, sin ejecutar nada del paquete."""
from pathlib import Path
import argparse
import hashlib
import shutil
import tempfile
import zipfile

BASE = Path(__file__).resolve().parent
NOMBRE = "Nexus-Secretaria-2.4-Codigo.zip"
HUELLA = "694238a091805748bed00801838b7115234d0362d7fc7d8c506d4c5e5c421e34"
RAIZ = "nexus-secretaria"
ARCHIVOS = {
    "app.js": "src/secretaria/app.js",
    "creditos.html": "src/secretaria/creditos.html",
    "estilos.css": "src/secretaria/estilos.css",
    "icono.svg": "src/secretaria/icono.svg",
    "index.html": "src/secretaria/index.html",
    "manual.html": "src/secretaria/manual.html",
    "motor.js": "comun/motor.js",
    "paquete.json": "src/secretaria/paquete.json"
}

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("paquete", nargs="?", type=Path, default=BASE / NOMBRE)
    parser.add_argument("--destino", type=Path, default=BASE / "proyecto")
    args = parser.parse_args()
    destino = args.destino.resolve()
    if destino.exists():
        parser.error("Elige una carpeta nueva con --destino para conservar tu proyecto actual.")
    if not args.paquete.is_file():
        parser.error(f"Descarga {NOMBRE} desde el enlace de código de README.md.")
    with args.paquete.open("rb") as archivo:
        if hashlib.file_digest(archivo, "sha256").hexdigest() != HUELLA:
            parser.error("El ZIP no coincide con la edición publicada. Revisa la versión y el origen.")
        archivo.seek(0)
        with tempfile.TemporaryDirectory(dir=destino.parent) as tmp:
            with zipfile.ZipFile(archivo) as paquete:
                paquete.extractall(tmp)  # Solo el ZIP de referencia con huella verificada.
            proyecto = Path(tmp) / RAIZ
            for nombre, ruta in ARCHIVOS.items():
                shutil.copyfile(BASE / nombre, proyecto / ruta)
            proyecto.rename(destino)
    print("Proyecto preparado en", destino)
    print("Para construir el HTML ejecuta python construir.py dentro del proyecto.")

if __name__ == "__main__":
    main()
