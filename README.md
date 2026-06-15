# InsideAirbnb - IPM Grupo 33

Aplicacao web desenvolvida para a unidade curricular de IPM, inspirada no
projeto Inside Airbnb. A interface permite explorar dados de alojamentos por
cidade, comparar metricas entre cidades, analisar evolucao temporal, consultar
top de bairros e identificar possiveis anomalias.

## Grupo

- Heitor Araújo Fernandes - a106933
- Henrique Moura Palma Brito - a107378
- José Pedro Joaquim Pereira - a106874

Video de demonstracao:
https://drive.google.com/drive/folders/12qEA-b33Xb_mBF76UYETu2pl98u9yhFU?usp=sharing

## Tecnologias

- Frontend: Vue 3, Vite, Vue Router, Pinia, ECharts e Leaflet
- Backend: Node.js, Express e CORS
- Dados: ficheiro JSON local gerado a partir de CSV/JSON com dados por pais,
  cidade e trimestre

## Estrutura do projeto

```text
.
├── backend/
│   ├── server.js                 # API Express
│   ├── package.json
│   └── build_jsondb/
│       ├── build_jsondb.py       # gera db.json a partir de uma pasta de dados
│       ├── trim_csvs.py
│       └── db.json               # base de dados usada pela API
├── frontend/
│   ├── src/
│   │   ├── components/           # componentes comuns
│   │   ├── services/api.js       # chamadas HTTP para o backend
│   │   ├── store/store.js        # store Pinia
│   │   ├── router/index.js       # rotas da aplicacao
│   │   └── views/                # paginas da aplicacao
│   ├── package.json
│   └── vite.config.js
└── README.md
```

## Requisitos

- Node.js 18 ou superior
- npm
- Python 3, apenas se for necessario regenerar `backend/build_jsondb/db.json`

## Instalacao

Instalar dependencias do backend:

```bash
cd backend
npm install
```

Instalar dependencias do frontend:

```bash
cd frontend
npm install
```

## Executar em desenvolvimento

Abrir dois terminais.

Terminal 1, API:

```bash
cd backend
npm start
```

A API fica disponivel em:

```text
http://localhost:3000
```

Terminal 2, frontend:

```bash
cd frontend
npm run dev
```

O Vite indica o endereco local da aplicacao, normalmente:

```text
http://localhost:5173
```

## Scripts principais

Backend:

```bash
npm start
```

Frontend:

```bash
npm run dev
npm run build
npm run preview
```

## Funcionalidades

- Pesquisa e selecao de cidades
- Destaque das cidades com mais alojamentos
- Visao geral por cidade com metricas de alojamentos ativos, preco medio,
  ocupacao e anomalias
- Filtros por cidade, trimestre, tipo de quarto, intervalo de preco e bairro
- Analise temporal por preco/noite, reviews por mes ou ocupacao
- Top 5 bairros por metrica selecionada
- Comparacao de 2 a 5 cidades
- Deteccao e filtragem de anomalias por ocupacao elevada e picos de preco
- Paginas informativas de About e Donate
- Exportacao de alguns graficos/relatorios em PDF a partir das vistas

## Rotas do frontend

```text
/                              Home
/city/:city                    Visao geral da cidade
/city/:city/temporal           Analise temporal
/city/:city/top-neighbourhoods Top de bairros
/city/:city/statistics         Estatisticas
/city/:city/compare            Comparacao de cidades
/city/:city/anomalies          Anomalias da cidade
/anomalies                     Anomalias globais
/about                         Sobre o projeto
/donate                        Donativos
```

## API

A API carrega os dados a partir de `backend/build_jsondb/db.json`, a menos que
seja definido outro caminho com a variavel de ambiente `DB_PATH`.

### `GET /health`

Verifica se a API esta ativa.

```json
{ "ok": true }
```

### `GET /cities`

Lista cidades disponiveis e indica se existe alguma anomalia associada.

### `GET /city-stats`

Devolve estatisticas agregadas por cidade:

- pais
- cidade
- numero de listings
- ocupacao media
- existencia de anomalias

### `GET /listings`

Devolve alojamentos. Suporta filtros por query string:

```text
country=portugal
city=porto
quarter=q1
room_types=entire,private
min_price=50
max_price=200
limit=100
```

Aliases tambem suportados:

- `room_type`, `rooms` para tipos de alojamento
- `pmin`, `pmax` para preco minimo e maximo
- `all`, `all-year`, `all_year`, `all year` para todos os trimestres

Exemplo:

```bash
curl "http://localhost:3000/listings?city=porto&quarter=q1&room_types=entire,private&min_price=50&max_price=200"
```

## Dados

O backend espera uma estrutura JSON aninhada no formato:

```text
pais -> cidade -> trimestre -> ficheiros -> linhas
```

Para gerar `db.json` a partir de uma pasta de dados:

```bash
cd backend/build_jsondb
python3 build_jsondb.py db
```

Exemplo de estrutura de entrada:

```text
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

O ficheiro gerado fica em:

```text
backend/build_jsondb/db.json
```

Tambem e possivel usar outro ficheiro:

```bash
DB_PATH=/caminho/para/db.json npm start
```

## Criterios de anomalia

No backend, uma cidade e marcada com anomalia quando algum alojamento cumpre
uma das condicoes:

- `estimated_occupancy_l365d >= 300`
- `availability_365 < 65`, apenas quando nao existe valor numerico de ocupacao

Nas vistas de anomalias, a interface tambem distingue ocupacao elevada e
possiveis picos de preco.

## Build de producao

Gerar build do frontend:

```bash
cd frontend
npm run build
```

Pre-visualizar build:

```bash
npm run preview
```

## Notas de desenvolvimento

- O frontend assume que a API corre em `http://localhost:3000`.
- A configuracao do endpoint esta em `frontend/src/services/api.js`.
- As rotas da aplicacao estao em `frontend/src/router/index.js`.
- O estado global de cidades e alojamentos esta em `frontend/src/store/store.js`.
- Nao existem testes automatizados configurados no projeto neste momento.
