# build_jsondb

Assemble single a `db.json` file from several source files

## Usage

```bash
python3 build_jsondb.py db
```

It will recursively read all CSV and JSON files in folder `db`, and produce a `db.json` file.

## Estrutura do diretório de entrada

Os dados devem estar organizados por país, cidade e trimestre:

```
db/
  portugal/
    porto/
      q1/
        listings.csv
      q2/
        listings.csv
      q3/
        listings.csv
```

O ficheiro gerado (`db.json`) fica estruturado como um objeto aninhado `pais -> cidade -> quarter -> ficheiros`, permitindo escolher facilmente o trimestre a carregar no frontend.
