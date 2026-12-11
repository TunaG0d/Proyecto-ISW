"""Catálogo taxonómico relacional de 5 ejes (Ulises Sepúlveda, Dec 10, 2026) e ISO 639."""

import re
import unicodedata

from services.taxonomy_i18n import SUPPORTED_UI_LANGS, TAG_TRANSLATIONS

ISO_LANGUAGES = [
    {"code": "es", "es": "Español", "en": "Spanish", "pt": "Espanhol", "zh": "西班牙语", "hi": "स्पेनिश", "fr": "Espagnol", "ar": "الإسبانية", "ru": "Испанский"},
    {"code": "en", "es": "Inglés", "en": "English", "pt": "Inglês", "zh": "英语", "hi": "अंग्रेज़ी", "fr": "Anglais", "ar": "الإنجليزية", "ru": "Английский"},
    {"code": "zh", "es": "Chino", "en": "Chinese", "pt": "Chinês", "zh": "中文", "hi": "चीनी", "fr": "Chinois", "ar": "الصينية", "ru": "Китайский"},
    {"code": "hi", "es": "Hindi", "en": "Hindi", "pt": "Hindi", "zh": "印地语", "hi": "हिन्दी", "fr": "Hindi", "ar": "الهندية", "ru": "Хинди"},
    {"code": "fr", "es": "Francés", "en": "French", "pt": "Francês", "zh": "法语", "hi": "फ़्रेंच", "fr": "Français", "ar": "الفرنسية", "ru": "Французский"},
    {"code": "ar", "es": "Árabe", "en": "Arabic", "pt": "Árabe", "zh": "阿拉伯语", "hi": "अरबी", "fr": "Arabe", "ar": "العربية", "ru": "Арабский"},
    {"code": "pt", "es": "Portugués", "en": "Portuguese", "pt": "Português", "zh": "葡萄牙语", "hi": "पुर्तगाली", "fr": "Portugais", "ar": "البرتغالية", "ru": "Португальский"},
    {"code": "ru", "es": "Ruso", "en": "Russian", "pt": "Russo", "zh": "俄语", "hi": "रूसी", "fr": "Russe", "ar": "الروسية", "ru": "Русский"},
    {"code": "it", "es": "Italiano", "en": "Italian", "pt": "Italiano"},
    {"code": "de", "es": "Alemán", "en": "German", "pt": "Alemão"},
    {"code": "qu", "es": "Quechua", "en": "Quechua", "pt": "Quíchua"},
    {"code": "gn", "es": "Guaraní", "en": "Guarani", "pt": "Guarani"},
    {"code": "ay", "es": "Aimara", "en": "Aymara", "pt": "Aimará"},
    {"code": "arn", "es": "Mapudungun", "en": "Mapudungun", "pt": "Mapudungun"},
    {"code": "ja", "es": "Japonés", "en": "Japanese", "pt": "Japonês"},
    {"code": "ko", "es": "Coreano", "en": "Korean", "pt": "Coreano"},
    {"code": "zxx", "es": "Instrumental / Sin letra", "en": "Instrumental / No lyrics", "pt": "Instrumental / Sem letra"},
]


def get_localized_tag_fields(code: str, lang: str, label_es: str, label_en: str, label_pt: str, def_es: str = "", def_en: str = "", def_pt: str = ""):
    """Retorna (label, definition) para cualquiera de los 8 idiomas soportados."""
    target = (lang or "es").strip().lower()
    if target == "es":
        return (label_es or code), (def_es or "")
    if target == "en":
        return (label_en or label_es or code), (def_en or def_es or "")
    if target == "pt":
        return (label_pt or label_es or code), (def_pt or def_es or "")
    extra = (TAG_TRANSLATIONS.get(code) or {}).get(target)
    if extra:
        return extra[0], extra[1]
    return (label_en or label_es or code), (def_en or def_es or "")


def get_all_tag_labels(code: str, label_es: str, label_en: str, label_pt: str):
    """Retorna diccionario {lang: label} para los 8 idiomas de interfaz."""
    out = {
        "es": label_es or code,
        "en": label_en or label_es or code,
        "pt": label_pt or label_es or code,
    }
    extra_map = TAG_TRANSLATIONS.get(code) or {}
    for lcode in SUPPORTED_UI_LANGS:
        if lcode in out:
            continue
        if lcode in extra_map:
            out[lcode] = extra_map[lcode][0]
        else:
            out[lcode] = out["en"]
    return out

LANGUAGE_LABEL_TO_ISO = {}
for _lang in ISO_LANGUAGES:
    LANGUAGE_LABEL_TO_ISO[_lang["code"]] = _lang["code"]
    for _k in ("es", "en", "pt"):
        LANGUAGE_LABEL_TO_ISO[_lang[_k].lower()] = _lang["code"]


def normalize_text(value: str) -> str:
    if not value:
        return ""
    decomposed = unicodedata.normalize("NFD", str(value))
    stripped = "".join(ch for ch in decomposed if unicodedata.category(ch) != "Mn")
    return re.sub(r"\s+", " ", stripped).strip().lower()


def resolve_language_iso(raw_language: str) -> str:
    norm = normalize_text(raw_language)
    if not norm:
        return ""
    if norm in LANGUAGE_LABEL_TO_ISO:
        return LANGUAGE_LABEL_TO_ISO[norm]
    for label_norm, iso_code in LANGUAGE_LABEL_TO_ISO.items():
        if norm == normalize_text(label_norm):
            return iso_code
    return ""


# Catálogo oficial de los 5 ejes + etiquetas temáticas curadas iniciales
CORE_TAXONOMY = [
    # --- EJE 1: Tipo de relación con el lugar (9 categorías cerradas) ---
    {
        "code": "REL_HABITAR",
        "axis": "eje1_relacion",
        "parent_code": None,
        "label_es": "Habitar y arraigar",
        "label_en": "Inhabiting and rooting",
        "label_pt": "Habitar e enraizar",
        "def_es": "La canción habla de vivir en un lugar y sentirse parte de él (casa, barrio, pueblo natal, pertenencia).",
        "def_en": "The song talks about living in a place and feeling part of it (home, neighborhood, hometown, belonging).",
        "def_pt": "A canção fala sobre viver em um lugar e sentir-se parte dele (casa, bairro, cidade natal, pertencimento).",
        "keywords": "casa hogar barrio pueblo natal pertenencia raiz raices habitar vivir comunidad vecindario techo tierra propia home neighborhood hometown roots belong",
        "is_system": 1,
    },
    {
        "code": "REL_TRABAJAR",
        "axis": "eje1_relacion",
        "parent_code": None,
        "label_es": "Trabajar con la naturaleza",
        "label_en": "Working with nature",
        "label_pt": "Trabalhar com a natureza",
        "def_es": "La canción muestra cómo las personas viven del entorno y lo transforman con su trabajo (campo, pesca, minería, pastoreo, oficios).",
        "def_en": "The song shows how people make a living from the environment and transform it through work (farming, fishing, mining, herding).",
        "def_pt": "A canção mostra como as pessoas vivem do ambiente e o transformam com seu trabalho (campo, pesca, mineração, pastoreio).",
        "keywords": "pesca pescador pescadores campo cultivo cosecha vendimia siembra arado minero mineria salitre pastoreo ganado oficio trabajo faena obrero canoa red farming fishing mining harvest",
        "is_system": 1,
    },
    {
        "code": "REL_VALORAR",
        "axis": "eje1_relacion",
        "parent_code": None,
        "label_es": "Valorar formas de vida",
        "label_en": "Valuing ways of life",
        "label_pt": "Valorizar modos de vida",
        "def_es": "La canción reconoce y aprecia los modos de vida, saberes y costumbres ligados a un lugar (saberes campesinos o indígenas, cocina, artesanía).",
        "def_en": "The song recognizes and appreciates ways of life, knowledge, and customs tied to a place (peasant or indigenous knowledge, cuisine, crafts).",
        "def_pt": "A canção reconhece e valoriza modos de vida, saberes e costumes ligados a um lugar (saberes camponeses ou indígenas, culinária, artesanato).",
        "keywords": "costumbre costumbres tradicion tradiciones saber saberes campesino campesina indigena ancestral artesania cocina fogon mate folklore identidad comunitario customs heritage craft",
        "is_system": 1,
    },
    {
        "code": "REL_APRECIAR",
        "axis": "eje1_relacion",
        "parent_code": None,
        "label_es": "Apreciar, celebrar y sacralizar",
        "label_en": "Appreciating, celebrating and sacralizing",
        "label_pt": "Apreciar, celebrar e sacralizar",
        "def_es": "La canción admira el lugar, lo celebra o lo considera sagrado (elogio del paisaje, fiestas religiosas, carnavales, lugares sagrados).",
        "def_en": "The song admires the place, celebrates it, or considers it sacred (praise of the landscape, religious festivals, carnivals, sacred sites).",
        "def_pt": "A canção admira o lugar, celebra-o ou considera-o sagrado (elogio da paisagem, festas religiosas, carnavais, lugares sagrados).",
        "keywords": "sagrado sagrada apus tutelar alabanza elogio paisaje hermoso belleza fiesta carnaval celebracion peregrinacion templo cerro santuario cielo sol luna sacred festival landscape beauty",
        "is_system": 1,
    },
    {
        "code": "REL_HERIR",
        "axis": "eje1_relacion",
        "parent_code": None,
        "label_es": "Herir y despojar",
        "label_en": "Wounding and dispossessing",
        "label_pt": "Ferir e despojar",
        "def_es": "La canción denuncia la destrucción de la naturaleza o la pérdida de un lugar (contaminación, extractivismo, zonas de sacrificio, desalojos).",
        "def_en": "The song denounces the destruction of nature or the loss of a place (pollution, extractivism, sacrifice zones, evictions).",
        "def_pt": "A canção denuncia a destruição da natureza ou a perda de um lugar (poluição, extrativismo, zonas de sacrifício, despejos).",
        "keywords": "contaminacion contaminado extractivismo represa tala deforestacion incendio destruccion veneno zona sacrificio desalojo despojo explotacion basura humo petroleo mineria toxica pollution mining dam deforestation eviction",
        "is_system": 1,
    },
    {
        "code": "REL_CONVIVIR_CIUDAD",
        "axis": "eje1_relacion",
        "parent_code": None,
        "label_es": "Convivir en la ciudad",
        "label_en": "Coexisting in the city",
        "label_pt": "Conviver na cidade",
        "def_es": "La canción retrata la vida urbana y los encuentros o distancias entre quienes la habitan (calle, transporte público, plaza, segregación).",
        "def_en": "The song portrays urban life and the encounters or distances among city dwellers (street, public transit, square, segregation).",
        "def_pt": "A canção retrata a vida urbana e os encontros ou distâncias entre quem a habita (rua, transporte público, praça, segregação).",
        "keywords": "ciudad urbano urbana calle avenidas esquina metro micro autobus transporte plaza semaforo edificio cemento asfalto poblacion segregacion periferia city street urban transit",
        "is_system": 1,
    },
    {
        "code": "REL_PARTIR_VOLVER",
        "axis": "eje1_relacion",
        "parent_code": None,
        "label_es": "Partir y volver",
        "label_en": "Leaving and returning",
        "label_pt": "Partir e voltar",
        "def_es": "La canción trata del movimiento entre lugares y la añoranza (migración, exilio, viaje, retorno, nostalgia).",
        "def_en": "The song deals with movement between places and longing (migration, exile, travel, return, nostalgia).",
        "def_pt": "A canção trata do movimento entre lugares e da saudade (migração, exílio, viagem, retorno, nostalgia).",
        "keywords": "migracion migrar migrante exilio destierro partir volver regreso retorno viaje maleta tren frontera lejos distancia anoranza nostalgia diaspora saudade migration exile return travel longing",
        "is_system": 1,
    },
    {
        "code": "REL_RESISTIR",
        "axis": "eje1_relacion",
        "parent_code": None,
        "label_es": "Resistir y reclamar",
        "label_en": "Resisting and claiming",
        "label_pt": "Resistir e reivindicar",
        "def_es": "La canción defiende un territorio o reclama derechos sobre él (luchas territoriales, movimientos sociales).",
        "def_en": "The song defends a territory or claims rights over it (territorial struggles, social movements).",
        "def_pt": "A canção defende um território ou reivindica direitos sobre ele (lutas territoriais, movimentos sociais).",
        "keywords": "resistencia resistir reclamar defensa defender territorio derechos lucha marcha protesta justicia dignidad huelga sindical campesinos defensa del agua resist territory struggle rights",
        "is_system": 1,
    },
    {
        "code": "REL_CONVIVIR_AMENAZA",
        "axis": "eje1_relacion",
        "parent_code": None,
        "label_es": "Convivir con la amenaza",
        "label_en": "Living with hazard",
        "label_pt": "Conviver com a ameaça",
        "def_es": "La canción habla de vivir con riesgos del entorno y de cómo se enfrentan (terremotos, tsunamis, aluviones, sequía, incendios).",
        "def_en": "The song speaks about living with environmental hazards and how people cope with them (earthquakes, tsunamis, mudslides, drought, wildfires).",
        "def_pt": "A canção fala sobre viver com riscos ambientais e como enfrentá-los (terremotos, tsunamis, deslizamentos, seca, incêndios).",
        "keywords": "terremoto sismo temblor tsunami maremoto aluvion inundacion crecida sequia incendio volcan erupcion helada tormenta temporal desastre riesgo amenaza earthquake flood drought wildfire",
        "is_system": 1,
    },

    # --- EJE 2c: Mirada temporal (4 opciones) ---
    {
        "code": "TIEMPO_MEMORIA",
        "axis": "eje2_mirada",
        "parent_code": None,
        "label_es": "Memoria",
        "label_en": "Memory",
        "label_pt": "Memória",
        "def_es": "Recuerda cómo era el lugar en el pasado.",
        "def_en": "Remembers how the place used to be in the past.",
        "def_pt": "Lembra como o lugar era no passado.",
        "keywords": "recuerdo memoria ayer antes infancia nino abuelos pasado historia antaño recuerdo how it used to be memory past",
        "is_system": 1,
    },
    {
        "code": "TIEMPO_PRESENTE",
        "axis": "eje2_mirada",
        "parent_code": None,
        "label_es": "Presente",
        "label_en": "Present",
        "label_pt": "Presente",
        "def_es": "Retrata el lugar tal como es hoy.",
        "def_en": "Portrays the place as it is today.",
        "def_pt": "Retrata o lugar como é hoje.",
        "keywords": "hoy ahora actual actualidad presente cotidiano dia a dia today now present",
        "is_system": 1,
    },
    {
        "code": "TIEMPO_CAMBIO",
        "axis": "eje2_mirada",
        "parent_code": None,
        "label_es": "Cambio",
        "label_en": "Change",
        "label_pt": "Mudança",
        "def_es": "Contrasta un antes y un después del lugar.",
        "def_en": "Contrasts a before and after of the place.",
        "def_pt": "Contrasta um antes e um depois do lugar.",
        "keywords": "cambio transformacion antes despues ya no queda desaparecio crecio modernizacion se seco before after changed",
        "is_system": 1,
    },
    {
        "code": "TIEMPO_FUTURO",
        "axis": "eje2_mirada",
        "parent_code": None,
        "label_es": "Futuro deseado",
        "label_en": "Desired future",
        "label_pt": "Futuro desejado",
        "def_es": "Imagina o reclama cómo debería ser el lugar en el futuro.",
        "def_en": "Imagines or demands how the place should be in the future.",
        "def_pt": "Imagina ou reivindica como o lugar deveria ser no futuro.",
        "keywords": "manana futuro esperanza sueno ojala volvera renacer construir porvenir sera tomorrow future hope dream",
        "is_system": 1,
    },

    # --- EJE 3: Escala (7 opciones) ---
    {
        "code": "ESCALA_CUERPO",
        "axis": "eje3_escala",
        "parent_code": None,
        "label_es": "Cuerpo",
        "label_en": "Body",
        "label_pt": "Corpo",
        "def_es": "Experiencia sensorial o corporal inmediata del espacio.",
        "def_en": "Immediate sensory or bodily experience of space.",
        "def_pt": "Experiência sensorial ou corporal imediata do espaço.",
        "keywords": "cuerpo piel manos pasos respiracion ojos voz latido body skin hands",
        "is_system": 1,
    },
    {
        "code": "ESCALA_CASA",
        "axis": "eje3_escala",
        "parent_code": None,
        "label_es": "Casa",
        "label_en": "Home",
        "label_pt": "Casa",
        "def_es": "Ámbito doméstico: la vivienda, el patio, la cocina.",
        "def_en": "Domestic scale: the home, courtyard, kitchen.",
        "def_pt": "Âmbito doméstico: a casa, o quintal, a cozinha.",
        "keywords": "casa hogar patio cocina ventana puerta cuarto techo rancho home kitchen house",
        "is_system": 1,
    },
    {
        "code": "ESCALA_BARRIO",
        "axis": "eje3_escala",
        "parent_code": None,
        "label_es": "Barrio",
        "label_en": "Neighborhood",
        "label_pt": "Bairro",
        "def_es": "Entorno vecinal: cuadra, plaza, población o aldea.",
        "def_en": "Neighborhood scale: block, square, local community.",
        "def_pt": "Entorno vizinho: quarteirão, praça, comunidade local.",
        "keywords": "barrio poblacion vecindario esquina plaza cuadra aldea caleta pueblito neighborhood block square",
        "is_system": 1,
    },
    {
        "code": "ESCALA_CIUDAD",
        "axis": "eje3_escala",
        "parent_code": None,
        "label_es": "Ciudad",
        "label_en": "City",
        "label_pt": "Cidade",
        "def_es": "Escala urbana o de puerto/localidad mayor.",
        "def_en": "Urban or port/city scale.",
        "def_pt": "Escala urbana ou de cidade/porto.",
        "keywords": "ciudad puerto urbe metropoli capital valparaiso lima buenos aires santiago bogota city port",
        "is_system": 1,
    },
    {
        "code": "ESCALA_REGION",
        "axis": "eje3_escala",
        "parent_code": None,
        "label_es": "Región",
        "label_en": "Region",
        "label_pt": "Região",
        "def_es": "Cuenca, cordillera, valle, desierto o territorio subnacional/transfronterizo.",
        "def_en": "Basin, mountain range, valley, desert, or subnational/cross-border territory.",
        "def_pt": "Bacia, cordilheira, vale, deserto ou território regional.",
        "keywords": "region cuenca valle altiplano pampa patagonia amazonia desierto cordillera litoral sur norte province basin valley",
        "is_system": 1,
    },
    {
        "code": "ESCALA_PAIS",
        "axis": "eje3_escala",
        "parent_code": None,
        "label_es": "País",
        "label_en": "Country",
        "label_pt": "País",
        "def_es": "Escala nacional o identidad territorial de un país.",
        "def_en": "National scale or territorial identity of a country.",
        "def_pt": "Escala nacional ou identidade territorial de um país.",
        "keywords": "pais nacion patria chile peru argentina colombia uruguay brasil cuba mexico bolivia country nation",
        "is_system": 1,
    },
    {
        "code": "ESCALA_PLANETA",
        "axis": "eje3_escala",
        "parent_code": None,
        "label_es": "Planeta",
        "label_en": "Planet",
        "label_pt": "Planeta",
        "def_es": "Escala global, planetaria o de la Tierra en su conjunto.",
        "def_en": "Global, planetary, or Earth-wide scale.",
        "def_pt": "Escala global, planetária ou da Terra como um todo.",
        "keywords": "planeta mundo tierra humanidad global oceano planeta tierra cambio climatico planet earth world global",
        "is_system": 1,
    },

    # --- EJE 5: Paisajes de interiorización (5 opciones + 3 tonos emocionales) ---
    {
        "code": "PAISAJE_MATERIALES",
        "axis": "eje5_paisaje",
        "parent_code": None,
        "label_es": "Espacios materiales",
        "label_en": "Material spaces",
        "label_pt": "Espaços materiais",
        "def_es": "Elementos físicos y visibles del lugar (relieve, agua, edificios, caminos, vegetación).",
        "def_en": "Physical and visible elements of the place (relief, water, buildings, roads, vegetation).",
        "def_pt": "Elementos físicos e visíveis do lugar (relevo, água, edifícios, caminhos, vegetação).",
        "keywords": "rio cerro montana piedra agua arena bosque puente camino edificio calle mar quebrada pampa relief water mountain",
        "is_system": 1,
    },
    {
        "code": "PAISAJE_SUJETOS",
        "axis": "eje5_paisaje",
        "parent_code": None,
        "label_es": "Sujetos y roles",
        "label_en": "Subjects and roles",
        "label_pt": "Sujeitos e papéis",
        "def_es": "Quiénes habitan el lugar y qué roles cumplen (pescadores, obreras, estudiantes, madres, pueblos).",
        "def_en": "Who inhabits the place and what roles they play (fishers, workers, students, elders, communities).",
        "def_pt": "Quem habita o lugar e que papéis desempenha (pescadores, operários, estudantes, comunidades).",
        "keywords": "pescador minero campesino obrero mujer nino anciano vecino estudiante pastor artesano gente pueblo workers community",
        "is_system": 1,
    },
    {
        "code": "PAISAJE_ENUNCIADOS",
        "axis": "eje5_paisaje",
        "parent_code": None,
        "label_es": "Enunciados",
        "label_en": "Statements and discourses",
        "label_pt": "Enunciados",
        "def_es": "Dichos, normas, relatos, leyes y discursos que circulan sobre el lugar.",
        "def_en": "Sayings, norms, stories, laws, and discourses circulating about the place.",
        "def_pt": "Ditos, normas, relatos, leis e discursos que circulam sobre o lugar.",
        "keywords": "dicen dicen que cuento leyenda promesa ley discurso prohibido refran norma voz prensa propaganda saying story law",
        "is_system": 1,
    },
    {
        "code": "PAISAJE_EMOCIONES",
        "axis": "eje5_paisaje",
        "parent_code": None,
        "label_es": "Emociones",
        "label_en": "Emotions",
        "label_pt": "Emoções",
        "def_es": "Lo que el lugar hace sentir (al marcarla se precisa el tono: apego, rechazo o ambivalencia).",
        "def_en": "What the place makes one feel (opens tone question: attachment, rejection/fear, or ambivalence).",
        "def_pt": "O que o lugar faz sentir (abre subpergunta de tom: apego, rejeição ou ambivalência).",
        "keywords": "sentir sentimiento emocion amor miedo dolor alegria tristeza rabia nostalgia ternura miedo angustia feeling emotion",
        "is_system": 1,
    },
    {
        "code": "PAISAJE_SIMBOLICO",
        "axis": "eje5_paisaje",
        "parent_code": None,
        "label_es": "Simbólico-proyectivos",
        "label_en": "Symbolic-projective",
        "label_pt": "Simbólico-projetivos",
        "def_es": "Lo que el lugar representa, simboliza o promete como horizonte de sentido.",
        "def_en": "What the place represents, symbolizes, or promises as a horizon of meaning.",
        "def_pt": "O que o lugar representa, simboliza ou promete como horizonte de sentido.",
        "keywords": "simbolo emblema bandera mito sagrado promesa utopia libertad identidad espiritu horizonte symbol myth identity",
        "is_system": 1,
    },
    {
        "code": "TONO_TOPOFILIA",
        "axis": "eje5_tono",
        "parent_code": "PAISAJE_EMOCIONES",
        "label_es": "Apego (Topofilia)",
        "label_en": "Attachment (Topophilia)",
        "label_pt": "Apego (Topofilia)",
        "def_es": "Vínculo afectivo positivo, cariño, orgullo o bienestar hacia el lugar.",
        "def_en": "Positive affective bond, affection, pride, or well-being toward the place.",
        "def_pt": "Vínculo afetivo positivo, carinho, orgulho ou bem-estar pelo lugar.",
        "keywords": "amor carino orgullo alegria ternura abrigo paz refugio hermoso querido topofilia love affection pride joy",
        "is_system": 1,
    },
    {
        "code": "TONO_TOPOFOBIA",
        "axis": "eje5_tono",
        "parent_code": "PAISAJE_EMOCIONES",
        "label_es": "Rechazo o temor (Topofobia)",
        "label_en": "Rejection or fear (Topophobia)",
        "label_pt": "Rejeição ou medo (Topofobia)",
        "def_es": "Miedo, rechazo, angustia, hostilidad o sufrimiento asociado al lugar.",
        "def_en": "Fear, rejection, distress, hostility, or suffering associated with the place.",
        "def_pt": "Medo, rejeição, angústia, hostilidade ou sofrimento associado ao lugar.",
        "keywords": "miedo temor odio rechazo hostil peligro infierno asfixia encierro miedo angustia dolor topofobia fear rejection",
        "is_system": 1,
    },
    {
        "code": "TONO_AMBIVALENCIA",
        "axis": "eje5_tono",
        "parent_code": "PAISAJE_EMOCIONES",
        "label_es": "Ambivalencia",
        "label_en": "Ambivalence",
        "label_pt": "Ambivalência",
        "def_es": "Tensión simultánea entre afecto y dolor, apego y rechazo hacia el mismo lugar.",
        "def_en": "Simultaneous tension between affection and pain, attachment and rejection toward the same place.",
        "def_pt": "Tensão simultânea entre afeto e dor, apego e rejeição pelo mesmo lugar.",
        "keywords": "contradiccion agridulce amor odio nostalgia dolor mezcla ambivalencia herida querida bittersweet contradiction",
        "is_system": 1,
    },

    # --- Etiquetas temáticas curadas iniciales (cerradas para usuarios, ampliables por Mod/Owner) ---
    {"code": "TEM_PESCA", "axis": "tematica", "parent_code": None, "label_es": "pesca", "label_en": "fishing", "label_pt": "pesca", "def_es": "Pesca artesanal o industrial y vida de caletas/ríos.", "def_en": "Artisanal or commercial fishing and coastal/river livelihoods.", "def_pt": "Pesca artesanal ou industrial e vida ribeirinha.", "keywords": "pesca pescador pescadores red bote canoa caleta mar rio", "is_system": 0},
    {"code": "TEM_RIO", "axis": "tematica", "parent_code": None, "label_es": "río", "label_en": "river", "label_pt": "rio", "def_es": "Cursos fluviales, riberas y navegación interior.", "def_en": "Rivers, riverbanks, and inland waterways.", "def_pt": "Rios, margens e navegação fluvial.", "keywords": "rio rios cuenca ribera afluente cauce corriente agua dulce", "is_system": 0},
    {"code": "TEM_CORDILLERA", "axis": "tematica", "parent_code": None, "label_es": "cordillera", "label_en": "mountain range", "label_pt": "cordilheira", "def_es": "Alta montaña, andes, cumbres y pasos cordilleranos.", "def_en": "High mountains, Andes, peaks, and mountain passes.", "def_pt": "Alta montanha, Andes, cumes e passos.", "keywords": "cordillera andes altiplano puna montaña cumbre nieve altura", "is_system": 0},
    {"code": "TEM_DESIERTO", "axis": "tematica", "parent_code": None, "label_es": "desierto", "label_en": "desert", "label_pt": "deserto", "def_es": "Paisajes áridos, pampas desérticas y oasis.", "def_en": "Arid landscapes, desert plains, and oases.", "def_pt": "Paisagens áridas, pampas desérticas e oásis.", "keywords": "desierto aridez sequia pampa salitre atacama dunas oasis", "is_system": 0},
    {"code": "TEM_MINERIA", "axis": "tematica", "parent_code": None, "label_es": "minería", "label_en": "mining", "label_pt": "mineração", "def_es": "Extracción mineral, salitreras, cobre, carbón u oro.", "def_en": "Mineral extraction, nitrate towns, copper, coal, or gold.", "def_pt": "Extração mineral, salitreiras, cobre, carvão ou ouro.", "keywords": "mineria mina minero salitre salitrera cobre carbon socavon", "is_system": 0},
    {"code": "TEM_BOSQUE_SELVA", "axis": "tematica", "parent_code": None, "label_es": "bosque y selva", "label_en": "forest and jungle", "label_pt": "floresta e selva", "def_es": "Ecosistemas boscosos, selvas tropicales o templadas.", "def_en": "Forest ecosystems, tropical or temperate rainforests.", "def_pt": "Ecossistemas florestais, selvas tropicais ou temperadas.", "keywords": "selva bosque amazonia amazonas arboles arboleda monte manglar", "is_system": 0},
    {"code": "TEM_COSTA_MAR", "axis": "tematica", "parent_code": None, "label_es": "costa y mar", "label_en": "coast and sea", "label_pt": "costa e mar", "def_es": "Litorales, puertos, islas y océanos.", "def_en": "Coastlines, ports, islands, and oceans.", "def_pt": "Litorais, portos, ilhas e oceanos.", "keywords": "costa mar oceano playa puerto isla archipielago ola marea", "is_system": 0},
    {"code": "TEM_HUMEDAL", "axis": "tematica", "parent_code": None, "label_es": "humedal", "label_en": "wetland", "label_pt": "área úmida", "def_es": "Ciénagas, esteros, bofedales y pantanos.", "def_en": "Marshes, wetlands, swamps, and lagoons.", "def_pt": "Pântanos, manguezais, lagoas e áreas alagadas.", "keywords": "humedal cienaga estero pantano laguna manglar anfibio", "is_system": 0},
    {"code": "TEM_AGRICULTURA", "axis": "tematica", "parent_code": None, "label_es": "agricultura", "label_en": "agriculture", "label_pt": "agricultura", "def_es": "Vida campesina, cultivos, vendimia y tierra agrícola.", "def_en": "Rural life, crops, grape harvest, and farmland.", "def_pt": "Vida camponesa, cultivos, colheita e terras agrícolas.", "keywords": "agricultura campesino siembra cosecha trigo maiz vendimia huerta valle", "is_system": 0},
    {"code": "TEM_MIGRACION", "axis": "tematica", "parent_code": None, "label_es": "migración", "label_en": "migration", "label_pt": "migração", "def_es": "Desplazamientos humanos, diáspora y fronteras.", "def_en": "Human displacement, diaspora, and borders.", "def_pt": "Deslocamentos humanos, diáspora e fronteiras.", "keywords": "migracion migrante exilio frontera diaspora destierro viaje", "is_system": 0},
    {"code": "TEM_IDENTIDAD_INDIGENA", "axis": "tematica", "parent_code": None, "label_es": "saberes indígenas", "label_en": "indigenous knowledge", "label_pt": "saberes indígenas", "def_es": "Cosmovisiones, lenguas y territorios de pueblos originarios.", "def_en": "Worldviews, languages, and territories of Indigenous peoples.", "def_pt": "Cosmovisões, línguas e territórios dos povos originários.", "keywords": "indigena originario quechua mapuche aimara guarani cosmovision apus ancestral", "is_system": 0},
    {"code": "TEM_CONTAMINACION", "axis": "tematica", "parent_code": None, "label_es": "contaminación", "label_en": "pollution", "label_pt": "poluição", "def_es": "Deterioro ambiental, residuos, derrames o aire contaminado.", "def_en": "Environmental degradation, waste, spills, or polluted air.", "def_pt": "Degradação ambiental, resíduos, derramamentos ou ar poluído.", "keywords": "contaminacion toxico humo relave derrame plastico basura polucion", "is_system": 0},
]

# Mapeo inicial para migrar las canciones semilla/existentes hacia el esquema relacional de 5 ejes
LEGACY_SONG_DEFAULT_CODES = {
    "Sube a Nacer Conmigo Hermano": [
        "REL_APRECIAR", "REL_HABITAR", "TIEMPO_MEMORIA", "ESCALA_REGION",
        "PAISAJE_MATERIALES", "PAISAJE_SIMBOLICO", "TEM_CORDILLERA", "TEM_IDENTIDAD_INDIGENA"
    ],
    "Río de los Pájaros Pintados (Ruta del Río Uruguay)": [
        "REL_TRABAJAR", "REL_VALORAR", "TIEMPO_PRESENTE", "ESCALA_REGION",
        "PAISAJE_MATERIALES", "PAISAJE_SUJETOS", "TEM_RIO", "TEM_PESCA"
    ],
    "La Jardinera / Arriba Quemando el Sol": [
        "REL_HERIR", "REL_RESISTIR", "TIEMPO_MEMORIA", "TIEMPO_CAMBIO", "ESCALA_REGION",
        "PAISAJE_MATERIALES", "PAISAJE_EMOCIONES", "TONO_TOPOFOBIA", "TEM_DESIERTO", "TEM_MINERIA"
    ],
    "Zamba de mi Esperanza": [
        "REL_HABITAR", "REL_APRECIAR", "TIEMPO_MEMORIA", "ESCALA_REGION",
        "PAISAJE_MATERIALES", "PAISAJE_EMOCIONES", "TONO_TOPOFILIA", "TEM_CORDILLERA"
    ],
    "La Flor de la Canela": [
        "REL_CONVIVIR_CIUDAD", "REL_APRECIAR", "TIEMPO_MEMORIA", "ESCALA_CIUDAD",
        "PAISAJE_MATERIALES", "PAISAJE_EMOCIONES", "TONO_TOPOFILIA", "TEM_RIO", "TEM_COSTA_MAR"
    ],
    "El Pescador": [
        "REL_TRABAJAR", "REL_VALORAR", "TIEMPO_PRESENTE", "ESCALA_REGION",
        "PAISAJE_MATERIALES", "PAISAJE_SUJETOS", "TEM_PESCA", "TEM_HUMEDAL", "TEM_RIO"
    ],
    "Canción de cuna para despertar a un negrito": [
        "REL_HABITAR", "REL_PARTIR_VOLVER", "TIEMPO_MEMORIA", "ESCALA_PAIS",
        "PAISAJE_SUJETOS", "PAISAJE_SIMBOLICO", "TEM_COSTA_MAR", "TEM_MIGRACION"
    ],
    "Volver a los 17": [
        "REL_VALORAR", "REL_HABITAR", "TIEMPO_MEMORIA", "ESCALA_REGION",
        "PAISAJE_EMOCIONES", "TONO_TOPOFILIA", "TEM_AGRICULTURA"
    ],
}


def generate_tag_code(axis: str, label_es: str) -> str:
    prefix_map = {
        "eje1_relacion": "REL_",
        "eje2_mirada": "TIEMPO_",
        "eje3_escala": "ESCALA_",
        "eje5_paisaje": "PAISAJE_",
        "eje5_tono": "TONO_",
        "tematica": "TEM_",
    }
    prefix = prefix_map.get(axis, "TEM_")
    slug = re.sub(r"[^a-z0-9]+", "_", normalize_text(label_es)).strip("_").upper()
    slug = slug[:36] or "ETIQUETA"
    return f"{prefix}{slug}"


def seed_taxonomy_tables(cursor):
    """Siembra el catálogo base de 5 ejes y migra etiquetas de canciones existentes sin duplicar."""
    for item in CORE_TAXONOMY:
        cursor.execute(
            """
            INSERT OR IGNORE INTO tags (
                code, axis, parent_code, label_es, label_en, label_pt,
                def_es, def_en, def_pt, keywords, is_closed, is_active, is_system
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 1, ?)
            """,
            (
                item["code"], item["axis"], item["parent_code"],
                item["label_es"], item["label_en"], item["label_pt"],
                item["def_es"], item["def_en"], item["def_pt"],
                item["keywords"], item["is_system"],
            ),
        )

    cursor.execute("SELECT id, code, label_es, label_en, label_pt FROM tags")
    tag_by_code = {}
    tag_by_norm_label = {}
    for tid, code, les, len_, lpt in cursor.fetchall():
        tag_by_code[code] = tid
        for lbl in (les, len_, lpt):
            n = normalize_text(lbl)
            if n:
                tag_by_norm_label[n] = tid

    # Migrar canciones sin relaciones en song_tags
    cursor.execute("SELECT id, title, tags, language, language_iso, country, country_iso FROM songs")
    song_rows = cursor.fetchall()
    for song_id, title, raw_tags, language, language_iso, country, country_iso in song_rows:
        if not language_iso and language:
            iso = resolve_language_iso(language)
            if iso:
                cursor.execute("UPDATE songs SET language_iso = ? WHERE id = ?", (iso, song_id))

        cursor.execute("SELECT COUNT(*) FROM song_tags WHERE song_id = ?", (song_id,))
        if cursor.fetchone()[0] > 0:
            continue

        assigned_ids = set()
        for code in LEGACY_SONG_DEFAULT_CODES.get(title, []):
            if code in tag_by_code:
                assigned_ids.add((tag_by_code[code], "seed"))

        if raw_tags:
            for raw_t in str(raw_tags).split(","):
                nt = normalize_text(raw_t)
                if not nt:
                    continue
                if nt in tag_by_norm_label:
                    assigned_ids.add((tag_by_norm_label[nt], "migrated"))

        for tid, src in assigned_ids:
            cursor.execute(
                "INSERT OR IGNORE INTO song_tags (song_id, tag_id, source) VALUES (?, ?, ?)",
                (song_id, tid, src),
            )


def resolve_tags_for_submission(cursor, requested_items, user_role: str, allow_auto_create: bool = False, user_id=None):
    """
    Resuelve códigos o nombres de etiquetas contra el catálogo cerrado.
    - Rol 'user': estricto, solo acepta etiquetas activas existentes en 'tags'.
    - Rol 'moderator'/'owner': si allow_auto_create=True, crea etiquetas temáticas cerradas nuevas automáticamente.
    """
    cursor.execute("SELECT id, code, axis, label_es, label_en, label_pt, is_active FROM tags")
    by_code = {}
    by_norm_label = {}
    for row in cursor.fetchall():
        tid, code, axis, les, len_, lpt, is_active = row
        info = {"id": tid, "code": code, "axis": axis, "label_es": les, "is_active": bool(is_active)}
        by_code[code.upper()] = info
        for lbl in (les, len_, lpt):
            n = normalize_text(lbl)
            if n:
                by_norm_label[n] = info

    resolved = []
    seen_ids = set()
    rejected = []

    for raw in (requested_items or []):
        token = str(raw or "").strip()
        if not token:
            continue
        info = by_code.get(token.upper()) or by_norm_label.get(normalize_text(token))

        if info and info["is_active"]:
            if info["id"] not in seen_ids:
                seen_ids.add(info["id"])
                resolved.append(info)
            continue

        if user_role in ("moderator", "owner") and allow_auto_create and not info:
            clean_label = normalize_text(token)
            if len(clean_label) >= 2:
                code = generate_tag_code("tematica", clean_label)
                suffix = 2
                base_code = code
                while code in by_code:
                    code = f"{base_code}_{suffix}"
                    suffix += 1
                cursor.execute(
                    """
                    INSERT INTO tags (
                        code, axis, parent_code, label_es, label_en, label_pt,
                        def_es, def_en, def_pt, keywords, is_closed, is_active, is_system, created_by_user_id
                    ) VALUES (?, 'tematica', NULL, ?, ?, ?, ?, ?, ?, ?, 1, 1, 0, ?)
                    """,
                    (
                        code, clean_label, clean_label, clean_label,
                        f"Etiqueta temática curada: {clean_label}.",
                        f"Curated thematic tag: {clean_label}.",
                        f"Tag temática curada: {clean_label}.",
                        clean_label, user_id,
                    ),
                )
                new_id = cursor.lastrowid
                new_info = {"id": new_id, "code": code, "axis": "tematica", "label_es": clean_label, "is_active": True}
                by_code[code] = new_info
                by_norm_label[clean_label] = new_info
                seen_ids.add(new_id)
                resolved.append(new_info)
                continue

        rejected.append(token)

    return resolved, rejected


STOPWORDS_CANDIDATES = {
    "de", "la", "el", "los", "las", "un", "una", "unos", "unas", "y", "o", "en", "con", "por", "para",
    "del", "al", "que", "se", "su", "sus", "como", "mas", "pero", "sobre", "entre", "esta", "este",
    "cancion", "musica", "lugar", "lugares", "personas", "tema", "muestra", "habla", "trata", "muy",
    "the", "and", "of", "to", "in", "for", "with", "song", "place", "about", "that", "this",
}


def extract_emergent_candidates(text: str, existing_labels_norm: set, limit: int = 5):
    """Detecta posibles términos emergentes desde respuestas abiertas que aún no existen en el catálogo."""
    norm = normalize_text(text)
    if not norm:
        return []
    tokens = re.findall(r"[a-z0-9]{4,}", norm)
    freq = {}
    for tok in tokens:
        if tok in STOPWORDS_CANDIDATES or tok in existing_labels_norm:
            continue
        freq[tok] = freq.get(tok, 0) + 1
    ordered = sorted(freq.items(), key=lambda kv: (-kv[1], kv[0]))
    return [term for term, _ in ordered[:limit]]
