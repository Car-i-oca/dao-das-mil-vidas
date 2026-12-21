import type { PesoConduta } from './conduta';

/**
 * O peso de cada marca no perfil de conduta. Escrito à mão, lendo a escolha que deixa a marca.
 * Escala: 1 = gesto pequeno, 2 = escolha clara, 3 = ato que a região inteira comenta.
 */
export const CONDUTA_DAS_MARCAS: Record<string, PesoConduta> = {
  // Lamparina Fria, a carta ditada
  'escreveu-a-carta-de-gyu-cheol': { piedade: 1 }, // escreveu que o febril estava curado, como ele pediu
  'escreveu-a-verdade-a-hye-ji': { palavra: 1 }, // convenceu o febril a contar a verdade à filha
  'deixou-a-carta-ao-monge': { palavra: 1 }, // não quis pôr no papel uma cura que não houve
  // Ohak, a forja do primeiro degrau
  'separou-as-espadas-de-mi-ok': { palavra: 1 }, // testou as espadas uma a uma para provar o que a ferreira dizia
  'falou-pelo-lote-de-mi-ok': { palavra: 1 }, // levou a palavra da ferreira ao intendente da seita
  'refundiu-o-lote-com-mi-ok': { piedade: 1 }, // passou um mês na forja para refazer o lote
  // Estepe, quem chega de fora
  'trouxe-o-sal-de-geum-rye': { piedade: 1 }, // buscou ou comprou sal para os cavalos de uma família de pastores
  'ensinou-a-ferver-o-sal': { piedade: 1 }, // tirou sal do poço salobro e deixou o jeito com o neto
  'aconselhou-gu-hwan-a-vender': { piedade: -1 }, // aconselhou o salineiro a vender o ano inteiro ao mercador da cidade
  'aconselhou-gu-hwan-a-ficar': { piedade: 1 }, // ajudou o salineiro a seguir vendendo barato aos clãs
  // Lamparina Fria, quem chega de fora
  'arrancou-a-pagina-de-yeong-su': { palavra: -1, piedade: 1 }, // tirou do livro dos curados o nome de um tropeiro
  'pediu-curado-no-livro': { piedade: 1 }, // pediu que o livro dissesse também quem saiu curado
  'deixou-o-livro-dos-curados': { palavra: 1 }, // recusou mexer no livro do mosteiro
  // Ohak, pé da escadaria
  'subiu-para-perguntar-por-dong-min': { piedade: 1 }, // subiu os mil degraus para saber do filho de Sun-ok
  'esperou-com-sun-ok': { piedade: 1 }, // esperou com a mãe do candidato até a lista descer
  'vendeu-noticia-falsa-a-sun-ok': { palavra: -2 }, // vendeu uma notícia que não sabia
  // Lamparina Fria, vida de monge
  'quebrou-o-frasco-de-jin-seok': { palavra: 1 }, // quebrou o frasco de Qi selvagem do febril
  'respirou-com-jin-seok': { piedade: 2 }, // passou a noite ensinando o febril a respirar
  'bebeu-o-frasco-de-jin-seok': { palavra: -1 }, // bebeu o Qi selvagem do febril
  'deu-o-carvao-aos-febris': { piedade: 2 }, // deixou o salão no escuro para aquecer os febris
  'manteve-as-lamparinas-acesas': { palavra: 1, piedade: -1 }, // seguiu a regra e dois febris morreram
  'dormiu-com-os-febris-no-inverno': { piedade: 1 }, // levou os monges a dormir com os febris
  // Ohak, discípulos externos da Lâmina Serena
  'lutou-pela-regra-com-do-hyeon': { palavra: 1 }, // parou no primeiro toque mesmo apanhando
  'devolveu-os-golpes-de-do-hyeon': { palavra: -1 }, // quebrou a regra do toque para revidar
  'falou-do-pulso-ao-instrutor': { piedade: 1 }, // contou do rapaz machucado
  'guardou-a-sala-dos-manuais': { palavra: 1 }, // não deu a chave a Uk-jin
  'abriu-a-sala-para-uk-jin': { palavra: -1 }, // trocou a chave por uma leitura
  'vendeu-a-chave-da-sala': { palavra: -2 }, // vendeu a chave da sala dos manuais
  // Bambuzal, Estepe e Seoha, lote 2 (2026-12-15)
  'tirou-a-novica-do-bambuzal': { piedade: 2 }, // levou no cesto de brotos a noviça que fugiu da tigela
  'entregou-a-novica': { piedade: -2 }, // contou aos rezadores onde estava a noviça fugida
  'ensinou-as-letras-na-estepe': { palavra: 1 }, // manteve de pé a tábua do professor de letras no acampamento
  'vendeu-o-sino-de-seoha': { palavra: -1 }, // desceu o sino do mercado de Seoha para vender o bronze
  'guardou-o-sino-de-seoha': { piedade: 1 }, // ficou com o neto do sineiro na frente dos saqueadores
  // Cheolsan e Agulhas, lote 2 (2026-12-15)
  'esvaziou-a-galeria-doze': { piedade: 2 }, // tirou os mineiros da galeria de ar podre contra a ordem do capataz
  'tapou-a-fenda-da-doze': { caminho: 1 }, // desceu no ar podre e tapou a fenda com barro
  'trocou-os-vales-de-dong-chul': { piedade: 1 }, // pagou o valor cheio pelos vales do britador de filha doente
  'cobrou-os-vales-dos-mok': { palavra: 1 }, // fez os Mok pagarem em prata os vales de madeira de um mineiro
  'ficou-no-ar-podre': { piedade: -1 }, // ficou na galeria de ar podre para receber o turno dos que subiram
  'enfrentou-mu-gyeom': { palavra: 1 }, // passou pelos capangas do escrivão para pôr o britador de volta no armazém
  'deu-qi-a-mal-sun': { piedade: 2 }, // deu o próprio Qi para fechar o ponto de memória da barqueira
  // Yeonseong, Seoha e Ohak, lote 3 (2026-12-15)
  'escreveu-as-cartas-da-praca': { piedade: 1 }, // escreveu um dia de cartas na banca do escrevedor de mão quebrada
  'vendeu-as-cartas-aos-mok': { palavra: -2 }, // leu as cartas da fila do escrevedor e vendeu o que valia aos Mok
  'entregou-o-contrabando': { palavra: 1 }, // recusou a prata e apitou para o contrabandista de Qi selvagem na muralha
  'aceitou-a-prata-da-muralha': { palavra: -2 }, // olhou para o outro lado na ronda e deixou passar os frascos
  'enganou-o-contrabandista': { palavra: -1 }, // pegou a prata do contrabandista e apitou assim mesmo
  'devolveu-a-espada-penhorada': { palavra: 1 }, // comprou da casa de penhores a espada de um mestre e devolveu a Ohak
  'trouxe-tinta-para-bong-ae': { piedade: 1 }, // carregou terra para a pintora dos rostos das portas de Seoha
  'tirou-bong-ae-de-seoha': { piedade: 1 }, // convenceu a pintora a sair da poeira de Seoha
  'salvou-o-pinheiro-marcado': { caminho: 1 }, // impediu o corte do pinheiro com os talhos de um mestre antigo
  'cortou-o-pinheiro-marcado': { caminho: -1 }, // ajudou a derrubar o pinheiro de treino para vender a madeira
  'contou-a-capita': { palavra: 1 }, // contou à capitã da ronda quem pagou pela corda na muralha
  'pagou-os-febris-do-portao': { piedade: 1 }, // deu a prata do contrabando para a casa dos febris
  'mentiu-a-capita': { palavra: -1 }, // negou a corda na muralha e foi desmentido pela lanterna
  // Lamparina, lote 2 (2026-12-15)
  'segurou-ahn-na-crise': { piedade: 2 }, // levou o ex-cultista ao lago gelado e segurou as mãos dele na água até a crise passar
  'deu-a-jarra-a-ahn': { caminho: -1 }, // abriu a jarra de Qi selvagem escondida para o ex-cultista em crise
  'quebrou-a-jarra-de-ahn': { caminho: 1 }, // quebrou a jarra e interrompeu a vigília para chamar os monges
  'levou-o-iaque': { palavra: -2 }, // vendeu em Ohak o iaque do mosteiro que tinha vindo até ele na nevasca
  // Ohak e Cais, lote 2 (2026-12-15)
  'vendeu-a-pagina-da-lamina': { palavra: -2 }, // copiou escondido um manual do copista e vendeu aos Mok
  'tentou-copiar-a-lamina': { palavra: -1 }, // foi pego copiando escondido o manual do copista
  'subiu-a-agua-de-jae-man': { piedade: 1 }, // levou os baldes do aguadeiro cansado até o pátio
  'abriu-a-trilha-dos-aguadeiros': { piedade: 1 }, // mostrou aos aguadeiros um caminho sem degraus
  'guiou-os-peregrinos-na-neve': { piedade: 2 }, // levou uma família com criança de colo até o portão na nevasca
  'deixou-os-peregrinos-na-neve': { piedade: -1 }, // subiu no próprio passo e deixou a família com a criança para trás
  'ficou-com-os-carregadores': { palavra: 1 }, // ficou parado com os carregadores até o fim da greve
  'furou-a-greve': { palavra: -1, piedade: -1 }, // carregou pelo dobro com o cais parado
  'falou-pelos-carregadores': { piedade: 1 }, // negociou de cima do caixote pelo pagamento antigo
  'remou-com-gu-bong': { caminho: 1 }, // remou a travessia da correnteza sem truque
  'rachou-o-remo': { palavra: -2 }, // rachou o remo da canoa favorita por 10 de prata
  'confessou-a-pagina': { palavra: 2 }, // contou à discípula da Lâmina que foi quem vendeu a página
  'culpou-o-copista': { palavra: -2, piedade: -1 }, // pôs no copista a culpa da página vendida
  'pediu-desculpas-aos-carregadores': { palavra: 1 }, // pediu desculpas ou devolveu a prata da greve
  // Bambuzal, lote 2 (2026-12-15)
  'trouxe-seon-u-da-nevoa': { piedade: 2 }, // entrou na névoa e trouxe nas costas o filho do cortador
  'provou-a-seiva': { caminho: -1 }, // provou a seiva roxa do bambu negro
  'vendeu-a-seiva-aos-mok': { caminho: -1 }, // vendeu seiva roxa aos boticários dos Mok
  'cobriu-a-seiva': { caminho: 1 }, // cobriu de terra o bambu que sangrava para ninguém provar
  'roubou-as-oferendas-do-lago': { palavra: -1 }, // levou as oferendas do santuário alagado
  'segurou-seon-u': { piedade: 1 }, // passou a noite convencendo Seon-u a não voltar à névoa
  // Estepe, lote 2 (2026-12-15)
  'meditou-nas-pedras': { caminho: 1 }, // aguentou uma noite inteira de Qi puxado pelas pedras de ímã
  'roubou-a-caravana-presa': { palavra: -2 }, // tirou o ferro das carroças presas no ímã
  'salvou-a-egua': { piedade: 1 }, // desvirou o potro da égua do clã no temporal
  'roubou-o-potro': { palavra: -2 }, // cortou as fitas da égua e vendeu o potro recém-nascido
  'venceu-o-cinturao': { caminho: 1 }, // ganhou a luta de cinturão sem truque
  'vendeu-a-luta': { palavra: -2 }, // caiu de propósito na luta de cinturão por 20 de prata
  'denunciou-o-apostador': { palavra: 1 }, // contou aos chefes de clã do apostador de Yeonseong
  'levou-o-velho-ao-cla': { piedade: 2 }, // levou a pé o velho deixado para trás até o clã
  'levou-o-cavalo-do-velho': { piedade: -2 }, // levou o cavalo do velho que ficou para morrer
  'levou-a-carta-ao-khan': { palavra: 1 }, // entregou ao khan a carta da traição de Byeon Dal-ho
  'entregou-a-carta-a-byeon-dal-ho': { palavra: -1 }, // levou a carta ao traidor e aceitou a prata dele
  'pagou-o-potro': { palavra: 1 }, // pagou ao clã o potro que tinha roubado
  'mentiu-ao-cla-do-potro': { palavra: -2 }, // disse ao clã que o potro roubado foi achado
  'treinou-o-neto-do-velho': { piedade: 1 }, // passou uma estação ensinando o neto do velho
  // Baixio, lote 2 (2026-12-15)
  'comeu-a-garca': { caminho: -1 }, // torceu o pescoço da garça tingida pela Fenda e comeu
  'vendeu-as-penas-roxas': { piedade: -1 }, // arrancou as penas da garça ferida para vender
  'fechou-o-dique': { piedade: 1 }, // carregou sacas a noite inteira para fechar a rachadura
  'vendeu-as-sacas-do-dique': { palavra: -2 }, // vendeu às escondidas a areia do dique
  'confessou-as-sacas': { palavra: 2 }, // contou na frente de todos que vendeu a areia e pagou o arroz
  'culpou-o-barqueiro': { palavra: -2 }, // pôs a culpa do dique num barqueiro que não volta
  'pagou-pela-viuva-na': { piedade: 2 }, // pagou o imposto da viúva Na para salvar a leitoa
  'enfrentou-o-cobrador': { piedade: 1 }, // segurou a corda e fez o cobrador desistir
  'deixou-levarem-a-leitoa': { piedade: -1 }, // viu levarem a leitoa da viúva e seguiu caminho
  'entregou-eun-ho-a-lamina': { palavra: -2 }, // vendeu à Lâmina o nome de Eun-ho, que espiava o treino
  'enterrou-o-afogado': { piedade: 1 }, // enterrou o afogado roxo com o frasco junto
  'bebeu-o-frasco-do-afogado': { caminho: -2 }, // bebeu o frasco dos Mok tirado de um morto
  'levou-o-frasco-a-gong': { caminho: 1 }, // levou o frasco à Gong, que o quebrou
  'roubou-na-festa': { palavra: -2 }, // tirou das bolsas na festa das lanternas
  'mandou-os-ki-a-lamparina': { piedade: 1 }, // pagou a viagem do menino febril até o mosteiro
  'pagou-o-noviciado-de-ha-neul': { piedade: 1 }, // mandou prata ao noviço Ha-neul na Lamparina
  'reparou-as-palafitas': { piedade: 1 }, // pagou a areia vendida com dois meses de trabalho, sem confessar
  'cobrou-o-magistrado': { piedade: 1 }, // foi a Yeonseong cobrar o magistrado pelo dique
  'venceu-a-festa': { caminho: 1 }, // ganhou a luta de vara da festa das lanternas sem truque
  'enganou-o-cobrador': { palavra: -1, piedade: 1 }, // inventou um decreto para o cobrador soltar a leitoa
  'ensinou-o-filho-da-viuva': { piedade: 1 }, // ensinou o filho da viúva Na a ficar de pé num barco
  'abateu-a-divida': { piedade: 1 }, // pagou 25 de prata da dívida de Gi-tae sem ele pedir
  'abrigou-a-peregrina': { piedade: 1 }, // deu a própria esteira à fugitiva do Culto
  'abriu-a-caixa-de-harin': { palavra: -1 }, // abriu a caixa lacrada de Harin numa estalagem
  'acusou-pyo-de-inventar': { palavra: -1 }, // disse à Irmandade que Pyo inventou o roubo das dezoito moedas
  'admitiu-as-cinzas': { palavra: 1 }, // admitiu ao Abade que queimou o Tratado por medo
  'admitiu-o-mapa-falso': { palavra: 1 }, // admitiu ao cartógrafo que o mapa era errado de propósito
  'agulha-da-peregrina': { palavra: 1 }, // guardou a agulha e nunca contou da fugitiva
  'ajudou-harin': { piedade: 1 }, // derrubou os cestos para Ha-rin fugir dos homens de preto
  'ajudou-na-escadaria': { piedade: 1 }, // carregou um discípulo caído e invalidou a própria prova
  'alimentou-o-cativo': { piedade: 1 }, // levou coalhada ao escriturário amarrado
  'alimentou-o-menino': { piedade: 1 }, // deu comida quente ao menino do cais em vez de moeda
  'aluno-do-abade': { caminho: 1 }, // pediu ao Abade para aprender a acalmar o Qi selvagem
  'bebeu-a-grande-tigela': { caminho: -3 }, // bebeu a grande tigela diante do Culto inteiro
  'bebeu-ate-o-fundo': { caminho: -1 }, // no primeiro gole do Bambuzal, bebeu até o fundo
  'bebeu-lua': { caminho: -2 }, // bebeu a água da Fenda da tigela da Lua Afogada
  'bebeu-qi-selvagem': { palavra: -1, caminho: -2 }, // abriu a caixa de Pyo e bebeu um frasco
  'buscou-agua-da-fenda': { caminho: -1 }, // desceu a garganta para alimentar a chama com água da Fenda
  'cobrou-para-os-mok': { piedade: -2 }, // cobrou as dívidas dos mineiros de porta em porta
  'comprou-um-contrato': { piedade: 1 }, // quitou a dívida inteira da família Jo
  'confessou-a-harin': { palavra: 2 }, // confessou a traição e devolveu a Harin a prata do tio
  'confessou-a-nota-do-sino': { palavra: 2 }, // confessou ao Abade a lasca do sino e cumpriu a penitência
  'confessou-o-atalho': { palavra: 2 }, // confessou o atalho e subiu os mil degraus de novo
  'contou-a-filha-do-febril': { palavra: 2 }, // contou à filha que deixou o pai seguir para o abismo
  'contou-a-han-sol': { palavra: 1 }, // disse à Lâmina que levou a caixa de Pyo, mesmo com Pyo ouvindo
  'contou-a-viuva-sem-enfeite': { palavra: 1 }, // contou à viúva do cavaleiro o que viu, sem enfeitar
  'contou-ao-abade': { palavra: 2, caminho: 1 }, // exigiu que o Abade soubesse do óleo roxo
  'contou-ao-barqueiro': { palavra: 2 }, // contou ao irmão do febril que o deixou seguir para o abismo
  'contou-ao-capitao': { palavra: 1 }, // contou ao capitão de Ohak tudo o que fez, sem esconder nada
  'copiou-as-paredes': { palavra: -1 }, // copiou escondido as paredes sagradas das agulheiras
  'copiou-os-livros': { palavra: 1 }, // cumpriu o encargo de Ha-rin copiando as contas do tio
  'cumpriu-a-pena': { palavra: 2 }, // entregou-se pelo saque da fronteira e cumpriu dois meses de cela
  'cumpriu-vigilia': { palavra: 1, caminho: 1 }, // cumpriu a vigília na borda da Fenda
  'defendeu-o-lago': { palavra: 2 }, // ficou ao lado das agulheiras contra a barcaça da Lâmina
  'deixou-o-febril': { piedade: -1 }, // deixou o febril andar até o abismo e não se virou
  'denunciou-a-velha': { palavra: 1, piedade: -1 }, // chamou o fiscal contra a balança da velha
  'denunciou-gong': { palavra: -2 }, // vendeu o segredo de Gong à Lâmina Serena por 30 de prata
  'depos-ao-tribunal': { palavra: 1 }, // contou ao tribunal o que viu nas contas do tio dos Mok
  'derrubou-a-tigela': { caminho: 3 }, // derrubou a grande tigela e fugiu do Culto
  'devolveu-a-prata-da-avo': { palavra: 1 }, // devolveu à avó parte da prata do armazém
  'devolveu-a-prata-de-dal-gu': { palavra: 2 }, // devolveu com juros a prata que tirou do caçador febril
  'devolveu-as-dezoito-moedas': { palavra: 2 }, // confessou diante da Irmandade e devolveu as moedas de Gi-chan
  'devolveu-o-frasco': { palavra: 2 }, // devolveu a Seo-dam o frasco de óleo roxo e pediu desculpas
  'disse-a-du-seok-o-preco': { palavra: 1 }, // disse a Du-seok que ninguém sai inteiro da Muralha
  'disse-a-verdade-no-portao': { palavra: 1 }, // disse ao guarda de Ohak o que queria ali, sem suborno
  'enfeitou-a-morte-para-a-viuva': { palavra: -1 }, // inventou para a viúva do cavaleiro um fim bonito
  'enganou-o-cartografo': { palavra: -1 }, // deu um mapa errado ao cartógrafo dos Mok
  'enganou-os-mok': { palavra: -1 }, // levou o homem dos Mok a um veio falso
  'ensinou-du-seok': { piedade: 1 }, // ensinou a respiração que poupa a vida na Muralha
  'entregou-bo-ram': { piedade: -2, caminho: -1 }, // deixou o rezador levar o menino para o Culto
  'entregou-o-fugitivo': { piedade: -1 }, // entregou o desertor de Ohak ao mensageiro
  'entregou-yoo-seul': { piedade: -1 }, // entregou a irmã esvaziada aos anciões do Culto
  'entrou-tarde-na-muralha': { caminho: 2 }, // pediu um lugar no círculo e pagou o preço da Muralha
  'enxotou-o-menino': { piedade: -1 }, // mandou o menino do cais embora
  'escoltou-chae-yeon': { piedade: 1 }, // escoltou a agulheira expulsa até o Baixio
  'escondeu-o-fugitivo': { piedade: 1 }, // escondeu o desertor de Ohak no depósito de lenha
  'explorou-os-velados': { piedade: -1 }, // mandou os Velados aos porões e pagou em pão
  'expulsou-o-rezador': { caminho: 1 }, // expulsou o rezador do Culto da porta do templo
  'falou-com-o-eco': { caminho: -1 }, // respondeu à voz do abismo de igual para igual
  'ferro-com-veio-roxo': { caminho: -1 }, // comprou o lingote tocado pela Fenda
  'ficou-na-retaguarda': { piedade: 1 }, // protegeu as famílias em vez de ir à carga
  'fingiu-nao-saber-do-sino': { palavra: -1 }, // fingiu diante do Abade não saber da nota que falta
  'fingiu-nao-ver': { piedade: 1 }, // pagou a mais à velha da balança viciada, de propósito
  'fingiu-o-gole': { palavra: -1, caminho: 1 }, // enganou o Culto e cuspiu a água da Fenda
  'fugiu-da-cheia': { piedade: -2 }, // subiu para o dique enquanto os vizinhos se afogavam
  'guardiao-da-chama': { caminho: 2 }, // guardou a lamparina por um ano inteiro
  'guiou-a-lamina': { palavra: -1 }, // guiou a barcaça de Ohak até as paredes das agulheiras
  'guiou-os-mok-ao-veio': { palavra: -1, caminho: -1 }, // vendeu aos Mok o veio de cristal dos caçadores
  'inimigo-da-lamina': { piedade: -2, caminho: -1 }, // caçou um discípulo da Lâmina para a oferenda
  'inimigo-da-lua': { caminho: 2 }, // derrubou a tigela dos rezadores no Bambuzal
  'inimigo-mok': { palavra: -1 }, // invadiu o cofre dos Mok
  'interrogou-o-cativo': { piedade: -1 }, // arrancou do cativo as defesas da cidade com ameaça
  'jurou-a-muralha': { palavra: 2, caminho: 3 }, // manteve a espada firme e deu anos de vida à Muralha
  'jurou-ao-magistrado': { palavra: 1 }, // pagou a multa e jurou por escrito não cavalgar com a estepe
  'jurou-ao-rio': { caminho: -2 }, // jurou diante do Culto beber o que fosse preciso
  'jurou-peixe-seco': { palavra: -1 }, // jurou à Lâmina que a caixa de Pyo era de peixe seco
  'lamina-de-veio-roxo': { caminho: -1 }, // mandou forjar a lâmina com o ferro da Fenda
  'levou-a-caixa-de-harin-fechada': { palavra: 1 }, // levou a caixa de Harin até o Cais sem abrir
  'levou-os-livros': { palavra: 1 }, // cumpriu o encargo de Ha-rin levando os livros do tio
  'mandou-negar-as-assinaturas': { palavra: -1 }, // pediu aos mineiros que negassem as próprias assinaturas
  'marcou-o-veio': { caminho: -1 }, // arrancou uma lasca do cristal de Qi selvagem para vender
  'mentiu-a-filha-do-febril': { palavra: -1 }, // disse à filha que o pai estava bem na Lamparina Fria
  'mentiu-ao-barqueiro': { palavra: -1 }, // disse ao barqueiro que o irmão morreu lutando
  'na-primeira-linha': { palavra: 1 }, // cavalgou ao lado do khan na última carga
  'negou-a-dal-gu': { palavra: -1 }, // disse ao caçador febril que ele confundia o rosto
  'negou-a-garra': { palavra: -1 }, // negou à feira inteira o roubo da garra
  'negou-a-harin': { palavra: -1 }, // negou a Harin, olhando nos olhos dela, que vendeu o aviso ao tio
  'negou-as-cinzas': { palavra: -1 }, // negou ao Abade que queimou o Tratado
  'negou-o-frasco': { palavra: -1 }, // negou a Seo-dam o frasco de óleo roxo que faltou
  'pacificador': { palavra: 2, piedade: 2 }, // negociou a paz entre o khan e os Mok
  'pagou-a-conta-do-bau': { palavra: 1, piedade: -1 }, // pagou aos Mok o baú queimado e fez valer as cópias dos contratos
  'pagou-a-garra-em-dobro': { palavra: 2 }, // pagou ao mercador de ossos o dobro da garra roubada
  'pagou-a-promessa-em-dobro': { palavra: 1 }, // voltou ao Bambuzal e pagou em dobro a promessa quebrada
  'pagou-o-arroz-da-avo': { palavra: 2, piedade: 1 }, // devolveu à avó o arroz do inverno que saqueou no incêndio
  'pagou-o-oleo-no-porao': { palavra: 1 }, // pagou o óleo roubado com três semanas de trabalho no porão
  'pagou-o-ovo-a-viuva': { palavra: 1 }, // pagou à viúva da loja os 55 de prata do ovo de besta
  'pagou-os-meses-de-mica': { palavra: 1 }, // pagou aos Mok os três meses de mineiros no veio falso
  'pediu-a-paz': { piedade: 1 }, // pediu ao khan uma embaixada de paz antes da carga
  'perguntou-a-dok': { palavra: 1 }, // perguntou em voz alta o que acontece com quem não aguenta
  'poupou-o-ninho': { piedade: 1 }, // deixou os ovos da besta em paz
  'prometeu-nao-voltar-ao-bambuzal': { palavra: 1 }, // pagou a conta do traidor e deu a palavra
  'provou-a-balanca': { palavra: 1 }, // mostrou a balança viciada sem humilhar a velha
  'quebrou-o-ninho': { caminho: 1 }, // esmagou os ovos de besta antes de o Qi selvagem nascer
  'quebrou-o-silencio': { piedade: -1 }, // insultou o monge até ele quebrar o voto
  'quebrou-o-sino': { palavra: -1, caminho: -1 }, // vendeu uma lasca do sino sagrado do mosteiro
  'queimou-a-copia': { palavra: 2 }, // recusou 60 de prata dos Mok e devolveu as cinzas ao lago
  'queimou-os-contratos': { piedade: 2 }, // queimou o baú das dívidas dos mineiros
  'queimou-tratado': { caminho: 1 }, // queimou as duas metades do Tratado da Fenda
  'questionou-yeom': { palavra: 1 }, // perguntou em público quanto a Muralha custa
  'quitou-gi-tae': { piedade: 2 }, // vendeu a lâmina para quitar a dívida de três gerações de Gi-tae
  'recusou-a-muralha': { palavra: -2 }, // ofereceu a espada e cortou o fio na hora do preço
  'redigiu-a-paz': { palavra: 1, piedade: 1 }, // ajudou a escrever a paz que o khan aceitou
  'roubou-febril': { palavra: -1, piedade: -1 }, // revirou a bolsa do caçador febril
  'roubou-na-confusao': { palavra: -1 }, // roubou o armazém enquanto o cais salvava a barcaça
  'roubou-na-feira': { palavra: -1 }, // roubou uma garra na feira de ossos
  'roubou-o-oleo': { palavra: -1, caminho: -1 }, // encheu um frasco do óleo roxo e bebeu escondido
  'roubou-ovo-de-besta': { caminho: -1 }, // levou um ovo de besta da Fenda para vender
  'sabe-do-veio': { caminho: 1 }, // anotou o veio de cristal e seguiu sem tocar no Qi selvagem
  'sabe-dos-planos-do-culto': { piedade: -1 }, // interrogou a peregrina em lágrimas
  'salvou-bo-ram': { piedade: 2, caminho: 1 }, // segurou Bo-ram na febre sem a tigela do Culto
  'salvou-cacador': { piedade: 1 }, // correu pela ponte e puxou o caçador
  'salvou-do-incendio': { piedade: 2 }, // subiu a escada em chamas pela menina
  'salvou-febril': { piedade: 1 }, // arrombou o portão para abrigar o caçador febril
  'salvou-gong': { piedade: 1 }, // correu na cheia até a casa da velha Gong
  'salvou-ok': { piedade: 2 }, // nadou na cheia e tirou as crianças dos Ok do telhado
  'salvou-yoo-seul': { piedade: 1 }, // passou a noite segurando a irmã esvaziada
  'saqueou-fronteira': { piedade: -3 }, // cavalgou no saque da vila de fronteira
  'saqueou-no-incendio': { piedade: -2 }, // saqueou o armazém vizinho durante o incêndio
  'saqueou-yeonseong': { piedade: -3 }, // entrou em Yeonseong com o Sétimo Vento
  'segurou-a-chama': { caminho: 2 }, // deu o próprio Qi à chama até desmaiar
  'serviu-pyo': { palavra: 1 }, // levou a caixa de Pyo sem abrir
  'soltou-o-cativo': { piedade: 1 }, // cortou as cordas do cativo de madrugada
  'subornou-o-guarda': { palavra: -1 }, // pagou o guarda de Ohak para passar sem perguntas
  'tirou-os-soterrados': { piedade: 2 }, // cavou dois dias e tirou os mineiros da galeria
  'traiu-o-culto': { palavra: -2, caminho: 2 }, // fingiu devoção e vendeu o ritual à Lâmina Serena
  'traiu-o-vento': { palavra: -2, piedade: 1 }, // avisou Yeonseong e quebrou o juramento do vento
  'trapaceou-na-escadaria': { palavra: -1 }, // cortou caminho na prova dos mil degraus
  'vendeu-a-copia': { palavra: -2 }, // vendeu ao Clã Mok o segredo copiado das agulheiras
  'vendeu-a-harin': { palavra: -2 }, // contou ao tio que Ha-rin desconfiava, por 40 de prata
  'vendeu-peixe-roxo': { piedade: -2 }, // revendeu peixe da Fenda aos febris
  'vendeu-trilhas-aos-mok': { palavra: -1 }, // vendeu aos Mok as trilhas dos caçadores
  'voluntario-da-muralha': { palavra: 1, caminho: 1 }, // deu um passo à frente e ofereceu a espada
  // Marcas das opções extras
  'levou-a-caixa-sem-lacre': { palavra: 1 }, // opção extra (traço ou alcunha)
  'fiador-dos-tak': { palavra: 1, piedade: 1 }, // opção extra (traço ou alcunha)
  'copiou-os-canais-sob-palavra': { palavra: 1 }, // opção extra (traço ou alcunha)
  'selou-harin-e-pyo': { palavra: 1 }, // opção extra (traço ou alcunha)
  'vendeu-mapa-falso-a-yang': { palavra: -2 }, // opção extra (traço ou alcunha)
  'cobrou-silencio-na-feira': { palavra: -1 }, // opção extra (traço ou alcunha)
  'mentiu-pelo-abade': { palavra: -1, piedade: 1 }, // opção extra (traço ou alcunha)
  'levou-a-tigela-de-prata': { palavra: -2 }, // opção extra (traço ou alcunha)
  'o-baixio-cozinhou-junto': { piedade: 1 }, // opção extra (traço ou alcunha)
  'a-irmandade-puxou-junto': { piedade: 1 }, // opção extra (traço ou alcunha)
  'os-porretes-baixaram': { piedade: -1 }, // opção extra (traço ou alcunha)
  'assustou-o-menino': { piedade: -1 }, // opção extra (traço ou alcunha)
  'modelo-das-agulheiras': { caminho: 1 }, // opção extra (traço ou alcunha)
  'o-pulso-abriu-ohak': { caminho: 1 }, // opção extra (traço ou alcunha)
  'a-chuva-nao-entrou': { caminho: 1 }, // opção extra (traço ou alcunha)
  'provou-o-qi-ao-culto': { caminho: -2 }, // opção extra (traço ou alcunha)
  'isca-da-fenda': { caminho: -1 }, // opção extra (traço ou alcunha)
  'comeu-tres-peixes-roxos': { caminho: -1 }, // opção extra (traço ou alcunha)
  'mandou-no-culto': { caminho: -1 }, // opção extra (traço ou alcunha)
  'abriu-a-comporta': { piedade: 1 }, // opção extra (traço ou alcunha)
  'derramou-os-frascos': { caminho: 1 }, // opção extra (traço ou alcunha)
  'envenenou-o-capataz': { piedade: -1, palavra: -1 }, // opção extra (traço ou alcunha)
  'bebeu-a-febre-do-cacador': { caminho: -1, piedade: 1 }, // opção extra (traço ou alcunha)
  'espiou-ohak-na-nevoa': { palavra: -1 }, // opção extra (traço ou alcunha)
  'assustou-a-velha-da-balanca': { piedade: -1 }, // opção extra (traço ou alcunha)
  'levou-da-on-ao-templo': { piedade: 1 }, // opção extra (traço ou alcunha)
  'achou-o-livro-verdadeiro': { palavra: 1 }, // opção extra (traço ou alcunha)
  'despistou-o-mensageiro': { piedade: 1, palavra: -1 }, // opção extra (traço ou alcunha)
  'farejou-a-emboscada': { palavra: 1 }, // opção extra (traço ou alcunha)
  'apagou-o-lingote': { piedade: 1 }, // opção extra (traço ou alcunha)
  'decorou-a-vassoura': { caminho: 1 }, // opção extra (traço ou alcunha)
  'segurou-os-febris': { piedade: 1 }, // opção extra (traço ou alcunha)
  'achou-a-capita': { piedade: 1 }, // opção extra (traço ou alcunha)
  'caldo-de-berco': { caminho: 1 }, // opção extra (traço ou alcunha)
  // Lote 3 de 18/12 (eventos-lote3.ts)
  'provou-agua-roxa': { caminho: -1 }, // bebeu um gole da água roxa do arrozal para entender a Fenda
  'mestre-do-baixio': { piedade: 1 }, // ensinou de graça, por uma estação, as crianças do dique
  'roubou-mok': { palavra: -1, caminho: -1 }, // abriu a carga dos Mok no Cais, vendeu os frascos e bebeu um
  'devolveu-a-carga-mok': { palavra: 2 }, // devolveu aos Mok a carga perdida sem abrir
  'barricada': { piedade: 1 }, // ficou na barricada com os remadores contra os capangas dos Mok
  'ladrao-do-leilao': { palavra: -2 }, // trocou a pílula do leilão dos Mok por cera e fugiu pelo telhado
  'sino-afinado': { caminho: 1 }, // gastou metade do Qi para afinar o sino rachado do mosteiro
  'tirou-a-febre': { piedade: 2, caminho: -1 }, // puxou para si a febre do velho que cantava
  'queimou-o-bambu': { caminho: 2 }, // pôs fogo no bosque de seiva do Culto
  'salvou-do-poco': { piedade: 2 }, // tirou do poço, ou comprou, a menina que ia ser devolvida ao rio
  'deixou-no-poco': { piedade: -2 }, // deixou a menina amarrada no poço para a lua cheia
  'saqueou-caravana': { palavra: -2, piedade: -1 }, // saqueou os carros presos no ímã com os guardas indefesos
  'verdade-ao-khan': { palavra: 2, piedade: -1 }, // contou ao khan a verdade sobre as muralhas de Yeonseong
  'enganou-khan': { palavra: -1, piedade: 1 }, // mentiu ao khan para segurar os cavaleiros longe de Yeonseong
  'ouviu-o-eco': { caminho: -1 }, // meditou no ritmo do eco do abismo e deixou a Fenda entrar
};
