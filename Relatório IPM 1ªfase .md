**InsideAirbnb – Relatório do Protótipo de Interface**

Link Figma: https://www.figma.com/design/MyV8bO3UxzrVu2gIMcf7Ff/InsideAirbnb?node-id=268-113&t=sZUpC6vJ9gBsf8c1-1

**Introdução**

Este relatório apresenta o protótipo de interface desenvolvido para a plataforma InsideAirbnb, que disponibiliza dados abertos sobre a atividade do Airbnb nas cidades com o objetivo de promover a transparência sobre o seu impacto nas comunidades locais. Criado como um projeto ativista de dados por Murray Cox, o InsideAirbnb procura capacitar cidadãos, investigadores e decisores a compreender e intervir no fenómeno do arrendamento turístico.

Apesar da riqueza dos dados disponíveis, a interface atual da plataforma é técnica e pouco acessível, motivando a criação de um novo protótipo em Figma centrado na experiência do utilizador. Este novo design visa tornar a exploração dos dados mais intuitiva, visual e adaptada a diferentes perfis, através de funcionalidades como mapas de calor, gráficos e filtros personalizados. O projeto tem como público-alvo três perfis principais: o cidadão comum, a investigadora/jornalista de dados e o decisor político. As secções seguintes analisam como a proposta responde às necessidades desses utilizadores, seguindo princípios reconhecidos de usabilidade e interação humano-computador.

O protótipo interativo, disponível no Figma, está organizado em vários ecrãs (frames) que representam as principais etapas de navegação. O utilizador inicia o percurso pela **home page**, pesquisando pela cidade que deseja ou então pode ir para as **"Trending Cities"**,  conjunto das cidades mais consultadas, promovendo a exploração imediata. A seleção de uma cidade leva a um **dashboard geral**, que apresenta dados agregados como número total de anúncios, tipos de alojamento e crescimento temporal. A partir daí, o utilizador pode aceder ao **mapa interativo por bairros**, com cores que indicam a densidade de alojamentos, e selecionar uma área para aceder à **página de detalhes do bairro**, onde encontrará gráficos, infográficos e indicadores específicos (preço médio, taxa de ocupação, etc.). Há ainda um **painel de filtros avançados**, gráficos comparativos entre bairros e uma **secção de tendências temporais** com dados históricos. O protótipo inclui também funcionalidades como **exportação de dados**, **ajuda contextual** (ícones com explicações), bem como uma página de **agradecimento/doações ("Donate")**, que reforça o carácter colaborativo e comunitário da iniciativa. Por fim temos uma página de **informação sobre o Inside Airbnb (“About us”).**

Todos estes elementos foram desenhados para oferecer uma experiência fluida, acessível e informativa, adequada aos diferentes perfis de utilizador definidos no projeto.

**Análise de Usabilidade (Heurísticas de Nielsen)**

A interface do protótipo InsideAirbnb foi concebida segundo as 10 heurísticas de Nielsen e as 8 regras de ouro de Shneiderman, assegurando uma experiência coerente, intuitiva e eficiente. O sistema fornece feedback imediato após cada ação (como filtros aplicados), garantindo visibilidade do estado e evitando ambiguidades. A consistência visual é mantida em todas as páginas, com ícones, cores e termos familiares ao utilizador, reforçando a correspondência com o mundo real.

O design oferece controlo e flexibilidade: o utilizador pode desfazer ações, navegar livremente e utilizar funcionalidades avançadas (como filtros múltiplos), respeitando diferentes níveis de experiência. Erros são prevenidos com restrições e confirmações, e mensagens claras orientam a recuperação em caso de falha. Por fim, a carga cognitiva é minimizada através de um layout limpo, informações visíveis e interações baseadas no reconhecimento, tornando o acesso aos dados fluido e acessível mesmo perante grande volume de informação.

Este conjunto de princípios aplicados resulta numa interface robusta, adaptada a utilizadores distintos, e em conformidade com as boas práticas de design de interação.

**Análise por Perfil de Utilizador**

O protótipo InsideAirbnb foi concebido com base em três perfis representativos de utilizadores: José Silva (cidadão local), Maria Santos (investigadora ou jornalista de dados) e António Costa (decisor político). Cada um destes perfis orientou o desenho de funcionalidades específicas e a organização da interface nos diversos ecrãs do protótipo Figma.

### **1\. José Silva – Cidadão Local**

**Objetivo:** José procura entender o impacto do Airbnb no seu bairro, através de uma navegação simples, visual e em português claro.

**Funcionalidades e frames:**

* **Mapa geral da cidade com dados básicos**

  * **Frame:** City Overview

  * Exibe o mapa da cidade com botão de zoom, dados principais (n.º de anúncios, preço médio, taxa de ocupação, etc.) e acesso a dados mais avançados como “Temporal Analysis”, “Statistics”, “Compare” e “Anomalies”.

* **Exploração de bairros críticos e anomalias**

  * **Frame:** Anomalies

  * Lista de anomalias como ocupação excessiva, listagens inativas e picos de preço em bairros selecionados. Há filtros intuitivos por tipo de anomalia, preço e tempo de análise.

* **Análise gráfica temporal simples**

  * **Frame:** Temporal Analysis

  * Mostra a evolução mensal do preço médio e da taxa de ocupação. Mapa interativo à direita com opção de bairro e botão “Generate report (PDF)”.

* **Ajuda visual e contextual**

  * Presentes nos frames com ícones de “info” e interface clara (ex: “Anomalies”, “Temporal Analysis” e “Statistics”).

* **Página de entrada intuitiva com pesquisa e cidades populares**

  * **Frame:** Home Page e Trending Cities

  * Entrada direta via pesquisa por cidade ou botões de cidades em destaque com bandeiras e ícones de navegação simples.

### **2\. Maria Santos – Investigadora ou Jornalista de Dados**

**Objetivo:** Maria necessita de acesso a dados pormenorizados, com gráficos comparativos, filtros avançados e possibilidade de exportar resultados.

**Funcionalidades e frames:**

* **Comparação entre cidades**

  * **Frame:** Compare cities

  * Gráfico de barras com cidades selecionadas, possui opções como “Professional vs Private” e botão de exportação de gráfico para PNG.

* **Comparação entre bairros**

  * **Frame:** Compare Neighbourhoods

  * Gráfico similar ao anterior mas centrado em bairros de uma mesma cidade. Permite comparar preços e listagens entre zonas. Possui uma opção para mostrar os top 5 bairos com maior preço por noite.

* **Exportação e relatórios**

  * **Presentes nos frames:** Temporal Analysis, Anomalies, Statistics

  * Botões visíveis para “Generate report (PDF)” e “Export graph (PNG)” permitem uso dos dados em apresentações ou análises externas.

* **Gestão detalhada de alojamentos**

  * **Frame:** Statistics	

  * Indicadores como tipo de alojamento (percentagem de casas inteiras, quartos privados, etc.) e média de noites alugadas. Mapa denso com pontos de listagens.

### **3\. António Costa – Decisor Político**

**Objetivo:** António precisa de visão executiva e indicadores sintéticos para apoiar decisões de política pública.

**Funcionalidades e frames:**

* **Dashboard executivo da cidade**

  * **Frame:** City Overview

  * Dados agregados como número de alojamentos anunciados, preço médio, taxa de ocupação e densidade por 1000 habitantes.

* **Monitorização de anomalias e risco**

  * **Frame:** Anomalies

  * Permite identificar zonas com potenciais irregularidades que exigem atenção regular, como alojamentos sem atividade ou com ocupação exagerada.

* **Indicadores de gestão**

  * **Frame:** Statistics

  * Dados relevantes para planeamento urbano: percentagem de alojamentos por tipo, média de atividade anual e estimativas de rendimento.

* **Comparação para benchmarking**

  * **Frames:** Compare cities e Compare Neighbourhoods

  * Gráficos que ajudam a posicionar a cidade face a outras capitais europeias ou dentro dos seus próprios bairros.

* **Design apto para apresentação institucional**

  * Todos os dashboards utilizam uma paleta de cores adequada, tipografia clara e elementos visuais prontos para exportação.

A proposta de interface equilibra simplicidade e profundidade, proporcionando a cada perfil de utilizador uma experiência adaptada ao seu nível de literacia digital e objetivos: desde a exploração básica do José, passando pela análise avançada de Maria, até à visão estratégica de António. Os frames do protótipo foram organizados para facilitar a navegação e permitir transições naturais entre visualizações, sempre com base nas heurísticas de usabilidade e princípios de design centrado no utilizador.

**Conclusão**

O protótipo InsideAirbnb cumpre o objetivo de tornar os dados complexos do Airbnb acessíveis a perfis diversos de utilizadores, aliando clareza visual, usabilidade e relevância prática. A interface foi construída com base em princípios sólidos de usabilidade (Nielsen e Shneiderman), garantindo uma experiência eficiente, consistente e centrada no utilizador. A análise por perfis demonstrou como a solução foi adaptada a diferentes necessidades, desde simples cidadãos a investigadores e decisores políticos.

O protótipo está disponível no link do Figma, com simulação interativa que permite testar os fluxos de navegação conforme os perfis apresentados. Através do modo de apresentação do Figma, é possível experimentar a interface como se fosse uma aplicação real, validando na prática as funcionalidades e decisões de design descritas no relatório.

