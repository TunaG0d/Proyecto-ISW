"""Motor local de sugerencia de etiquetas basado en TF-IDF, similitud coseno y reglas de los 5 ejes en 8 idiomas."""

import math
import re
import unicodedata
from abc import ABC, abstractmethod

from services.taxonomy import get_localized_tag_fields, normalize_text
from services.taxonomy_i18n import SUPPORTED_UI_LANGS, TAG_TRANSLATIONS

STOPWORDS = {
    # Español
    "de", "la", "el", "los", "las", "un", "una", "unos", "unas", "y", "o", "e", "u",
    "en", "con", "por", "para", "del", "al", "que", "se", "su", "sus", "es", "son",
    "como", "mas", "pero", "sobre", "entre", "esta", "este", "esto", "esa", "ese",
    "cancion", "musica", "tema", "letra", "habla", "muestra", "retrata", "cuenta",
    "donde", "cuando", "quien", "desde", "hasta", "hacia", "muy", "tan", "sin",
    # Inglés
    "the", "and", "or", "of", "to", "in", "for", "with", "on", "at", "by", "from",
    "this", "that", "is", "are", "was", "were", "song", "music", "about", "place",
    # Portugués
    "da", "do", "das", "dos", "em", "no", "na", "nos", "nas", "um", "uma", "com",
    "cancao", "sobre",
    # Francés
    "le", "la", "les", "un", "une", "des", "du", "et", "ou", "est", "sont", "dans",
    "pour", "avec", "sur", "par", "ce", "cette", "qui", "que", "chanson", "musique",
    # Ruso
    "и", "в", "во", "на", "с", "со", "к", "по", "о", "об", "от", "до", "из", "у",
    "не", "что", "как", "это", "песня", "музыка", "про",
    # Árabe
    "في", "من", "على", "إلى", "عن", "مع", "و", "أو", "هذه", "هذا", "التي", "الذي", "أغنية", "موسيقى",
    # Hindi
    "के", "का", "की", "में", "से", "को", "पर", "और", "या", "यह", "वह", "है", "हैं", "गीत", "संगीत",
    # Chino (unigramas funcionales)
    "的", "了", "在", "是", "和", "与", "对", "中", "歌", "曲",
}

REASON_PREFIX_BY_LANG = {
    "es": "Coincidencia contextual",
    "en": "Contextual match",
    "zh": "语境匹配",
    "hi": "संदर्भ मिलान",
    "fr": "Correspondance contextuelle",
    "ar": "تطابق سياقي",
    "pt": "Correspondência contextual",
    "ru": "Контекстное совпадение",
}

AXIS_REASON_BY_LANG = {
    "es": "Indicador textual de eje",
    "en": "Axis textual indicator",
    "zh": "轴向语义线索",
    "hi": "अक्ष पाठ संकेत",
    "fr": "Indicateur textuel d'axe",
    "ar": "مؤشر نصي للمحور",
    "pt": "Indicador textual de eixo",
    "ru": "Текстовый индикатор оси",
}

MULTILINGUAL_SYNONYMS = {
    "REL_HABITAR": "habiter foyer maison quartier appartenir racines vivre дом родной край жить квартал بيت حي جذور انتماء सना घर मोहल्ला अपनापन 居住 家乡 街区 归属感",
    "REL_TRABAJAR": "travailler peche mine recolte ferme labeur travailler nature работать рыбак шахта урожай труд عمل صيد زراعة منجم खेती मछुआरा खदान मेहनत 劳动 渔业 采矿 农耕",
    "REL_VALORAR": "coutumes savoirs patrimoine tradition artisanat cuisine обычаи ремесло наследие традиции фольклор تقاليد تراث حرفة شعبية परंपरा लोक ज्ञान शिल्प 传统 民俗 手工艺",
    "REL_APRECIAR": "celebrer sacre fete beaute montagne празднование красота священный петь славу احتفال جمال مقدس تمجيد उत्सव सुंदरता पवित्र 庆祝 礼赞 神圣 美丽",
    "REL_HERIR": "exploitation pollution deforestation pillage blesser разрушение вырубка загрязнение добыча تلوث استغلال تدمير قطع أشجار प्रदूषण दोहन कटाई 污染 采伐 破坏 掠夺",
    "REL_CONVIVIR_CIUDAD": "ville rue quartier metro autobus urbain город улица квартал метро автобус مدينة شارع حي حافلة शहर सड़क मोहल्ला नगरीय 城市 街道 街区 地铁 都市",
    "REL_PARTIR_VOLVER": "migration exil partir revenir nostalgie frontiere миграция изгнание уезжать вернуться тоска граница هجرة منفى رحيل عودة حنين حدود प्रवास विदा वापसी सीमा याद 迁徙 离别 归来 思乡 边境",
    "REL_RESISTIR": "resister lutte territoire droits protestation eau защита борьба протест права земля сопротивление مقاومة نضال أرض حقوق احتجاج प्रतिरोध अधिकार संघर्ष भूमि रक्षा 抗争 抵抗 权利 捍卫 土地",
    "REL_CONVIVIR_AMENAZA": "seisme tsunami inondation secheresse incendie risque землетрясение наводнение засуха пожар угроза زلزال تسونامي فيضان جفاف حريق भूकंप बाढ़ सूखा आग खतरा 地震 海啸 洪水 干旱 火灾 灾害",
    "TIEMPO_MEMORIA": "memoire souvenir enfance passe autrefois память прошлое детство воспоминание ذاكرة ماضي طفولة ذكريات स्मृति अतीत बचपन यादें 记忆 童年 往昔 回忆",
    "TIEMPO_PRESENTE": "aujourd hui maintenant present quotidien сегодня сейчас настоящее дни الحاضر اليوم الآن वर्तमान आज अभी 当下 今天 现在 日常",
    "TIEMPO_CAMBIO": "changement transformation avant apres перемена изменение раньше теперь стал تغير تحول قبل بعد परिवर्तन बदलाव पहले अब 变迁 变化 昔日 如今",
    "TIEMPO_FUTURO": "futur espoir demain rever construire будущее надежда завтра мечта завтрашний مستقبل أمل غدا حلم भविष्य आशा कल सपना 未来 希望 明天 梦想",
    "ESCALA_CUERPO": "corps peau mains souffle тело кожа руки дыхание جسد يد جلد نفس शरीर हाथ साँस 身体 皮肤 双手 呼吸",
    "ESCALA_CASA": "maison foyer cour cuisine дом жилище двор кухня بيت منزل فناء مطبخ घर आँगन रसोई 家 庭院 厨房 住所",
    "ESCALA_BARRIO": "quartier voisinage place village район квартал площадь деревня حي حارة ساحة قرية मोहल्ला चौक गाँव 街区 广场 邻里 村庄",
    "ESCALA_CIUDAD": "ville port metropole urbanisme город порт мегаполис столица مدينة ميناء عاصمة शहर बंदरगाह महानगर 城市 港口 都市",
    "ESCALA_REGION": "region bassin vallee cordillere desert регион долина бассейн хребет пустыня إقليم وادي حوض سلسلة جبال صحراء क्षेत्र घाटी पहाड़ रेगिस्तान 区域 流域 山谷 山脉 沙漠",
    "ESCALA_PAIS": "pays nation patrie frontiere страна нация родина государство بلد وطن دولة देश राष्ट्र देशभक्ति 国家 民族 祖国",
    "ESCALA_PLANETA": "planete terre monde global climatique планета земля мир глобальный كوكب أرض عالم مناخ पृथ्वी विश्व ग्रह 地球 世界 全球 气候",
    "PAISAJE_MATERIALES": "montagne fleuve pont rue foret гора река мост улица лес جبل نهر جسر شارع غابة पहाड़ नदी पुल जंगल 山 河 桥 街道 森林",
    "PAISAJE_SUJETOS": "pecheur mineur paysan migrant habitant рыбак шахтер крестьянин мигрант житель صياد عامل فلاح مهاجر مواطن मछुआरा किसान मज़दूर प्रवासी 渔民 矿工 农民 移民 居民",
    "PAISAJE_ENUNCIADOS": "discours message recit histoire mémoire речь послание рассказ история خطاب رسالة رواية संदेश कथन कहानी 话语 叙事 故事",
    "PAISAJE_EMOCIONES": "emotion joie amour peur nostalgie douleur эмоция радость любовь страх боль тоска عاطفة فرح حب خوف حنين ألم भावना प्रेम भय दर्द खुशी 情感 喜悦 爱 恐惧 怀念 痛苦",
    "PAISAJE_SIMBOLICO": "symbole metaphore reve mythe mere terre символ метафора мечта миф образ رمز استعارة حلم أسطورة प्रतीक रूपक सपना मिथक 象征 隐喻 梦想 神话",
    "TONO_TOPOFILIA": "amour affection tendresse fierte refuge любовь нежность гордость родной привязанность حب مودة حنين فخر انتماء प्रेम स्नेह गर्व अपनापन 热爱 依恋 温情 自豪",
    "TONO_TOPOFOBIA": "peur rejet angoisse enfer douleur страх отвержение тревога ужас бежать خوف رفض قلق ألم هروب भय अस्वीकृति डर पीड़ा 恐惧 排斥 痛苦 逃离",
    "TONO_AMBIVALENCIA": "ambivalence contraste doux amer противоречие любовь и боль двойственность تناقض بين حب وألم द्वंद्व प्रेम और दर्द 矛盾 爱恨交织 复杂",
    "TEM_PESCA": "peche pecheur filets canoa рыбалка рыбак сети лодка صيد سمك صياد قارب شبك मछली मछुआरा जाल नाव 捕鱼 渔夫 渔网 渔船",
    "TEM_RIO": "riviere fleuve courant rive bassin река течение берег бассейн نهر ضفة مجرى حوض नदी धारा तट बेसिन 河流 河岸 流域 江水",
    "TEM_CORDILLERA": "cordillere montagne sommet plateau valle хребет гора горы горах горный вершина плато ущелье جبل سلسلة قمة هضبة واد पर्वत चोटी पठार घाटी 山脉 高原 山峰 峡谷",
    "TEM_DESIERTO": "desert aride oasis dune sable пустыня засушливый оазис песок صحراء قاحل واحة رمل मरुस्थल रेगिस्तान सूखा रेत 沙漠 干旱 绿洲 荒漠",
    "TEM_MINERIA": "mine minier charbon cuivre sel шахта горняк уголь руда медь منجم تعدين عمال فحم نحاس खदान खनन कोयला तांबा 采矿 矿山 矿工 煤炭",
    "TEM_BOSQUE_SELVA": "foret jungle arbre bois rainforest лес тайга джунгли деревья тропики غابة أدغال أشجار مطيرة जंगल वन वर्षावन वृक्ष 森林 雨林 丛林 树木",
    "TEM_COSTA_MAR": "cote mer ocean vague port пляж берег море океан волна порт ساحل بحر محيط موجة ميناء तट समुद्र सागर लहर बंदरगाह 海岸 海洋 海浪 港口",
    "TEM_HUMEDAL": "marais zone humide estuaire mangrove болото эстуарий мангры заводь مستنقع أراض رطبة مصب منغروف आर्द्रभूमि दलदल मुहाना 湿地 沼泽 河口 红树林",
    "TEM_AGRICULTURA": "agriculture recolte semis champ ferme земледелие урожай поле сев ферма زراعة حصاد حقل فلاح कृषि खेती फसल खेत अनाज 农业 耕种 收获 农田",
    "TEM_MIGRACION": "migration migrant exil valise frontiere миграция эмигрант граница чемодан тоска هجرة مهاجر منفى حدود سفر प्रवास प्रवासी सीमा यात्रा 迁徙 移民 流亡 边境",
    "TEM_IDENTIDAD_INDIGENA": "autochtone indigene ancetre langue terre коренной народ предок язык земля تقاليد أصلية أجداد لغة أرض स्वदेशी आदिवासी पूर्वज भाषा भूमि 原住民 祖先 母语 传统",
    "TEM_CONTAMINACION": "pollution dechets toxique fumee contamination загрязнение токсичный отходы дым отрава تلوث نفايات سامة دخان प्रदूषण कचरा जहरीला धुआँ 污染 废水 废气 生态危机",
}


def light_stem(token: str) -> str:
    """Normalización morfológica ligera multi-idioma."""
    if not token:
        return token

    # Prefijo definido árabe "ال" (al-) y prefijos cortos comunes si queda raíz suficiente
    if any("\u0600" <= ch <= "\u06ff" for ch in token):
        if token.startswith("ال") and len(token) >= 5:
            return token[2:]
        return token

    # Cirílico (ruso): declinaciones y sufijos nominales/adjetivales conservando raíz >= 3
    if any("\u0400" <= ch <= "\u04ff" for ch in token):
        for suffix in (
            "ация", "ение", "ость", "ями", "ами", "ого", "его", "ому", "ему",
            "ыми", "ими", "ьем", "ью", "ия", "ии", "ию", "ие", "ах", "ях",
            "ом", "ем", "ам", "ям", "ов", "ев", "ой", "ей", "ий", "ый",
            "ая", "яя", "ое", "ее", "ые", "ие", "ть", "а", "я", "о", "е", "у", "ю", "ы", "и", "ь",
        ):
            if token.endswith(suffix) and len(token) - len(suffix) >= 3:
                return token[: -len(suffix)]
        return token

    if len(token) <= 4:
        return token
    for suffix in (
        "aciones", "amiento", "imientos", "idades", "adores", "adoras", "acion", "mente",
        "ando", "iendo", "ing", "tion", "ment", "ness", "ement", "ation", "oes",
        "es", "as", "os", "s",
    ):
        if token.endswith(suffix) and len(token) - len(suffix) >= 4:
            return token[: -len(suffix)]
    return token


def _fold_latin(word: str) -> str:
    decomposed = unicodedata.normalize("NFD", word)
    return "".join(ch for ch in decomposed if unicodedata.category(ch) != "Mn")


def tokenize(text: str):
    """Tokenizador Unicode compatible con ES/EN/PT/FR/RU/AR/HI/ZH (CJK con bigramas)."""
    if not text:
        return []
    lowered = unicodedata.normalize("NFC", str(text)).lower()
    tokens = []

    # 1) Secuencias de caracteres Han (Chino): bigramas + unigramas
    for run in re.findall(r"[\u4e00-\u9fff]+", lowered):
        if len(run) == 1:
            if run not in STOPWORDS:
                tokens.append(run)
        else:
            for i in range(len(run) - 1):
                bg = run[i : i + 2]
                if bg not in STOPWORDS:
                    tokens.append(bg)
            for ch in run:
                if ch not in STOPWORDS:
                    tokens.append(ch)

    # 2) Palabras alfabéticas en cualquier escritura (latino, cirílico, árabe, devanagari, etc.)
    cleaned = re.sub(r"[\u4e00-\u9fff]+", " ", lowered)
    for raw in re.findall(r"[^\W\d_]{2,}", cleaned, flags=re.UNICODE):
        is_ascii_latin = all(ord(c) < 0x0250 for c in raw)
        tok = _fold_latin(raw) if is_ascii_latin else raw
        if tok in STOPWORDS or raw in STOPWORDS:
            continue
        stemmed = light_stem(tok)
        tokens.append(stemmed)
        if stemmed != tok:
            tokens.append(tok)

    return tokens


class TagSuggester(ABC):
    """Interfaz desacoplada para estrategias de sugerencia de etiquetas cerradas."""

    @abstractmethod
    def suggest(self, song_payload: dict, catalog: list, approved_examples: list, limit: int = 6, lang: str = "es") -> list:
        raise NotImplementedError


class LocalTfidfTagSuggester(TagSuggester):
    """
    Sugeridor 100% local en Python puro (sin APIs externas) para los 8 idiomas de la app:
    1) Construye documentos por etiqueta combinando definiciones en 8 idiomas + sinónimos + canciones aprobadas.
    2) Calcula TF-IDF y similitud coseno contra el contexto de la canción entrante.
    3) Aplica refuerzos heurísticos coherentes con los 5 ejes de Ulises (tiempo, escala, tono emocional).
    """

    def suggest(self, song_payload: dict, catalog: list, approved_examples: list, limit: int = 6, lang: str = "es") -> list:
        if not catalog:
            return []

        target_lang = (lang or "es").strip().lower()
        if target_lang not in SUPPORTED_UI_LANGS:
            target_lang = "es"

        parts = [
            song_payload.get("title", ""),
            song_payload.get("locality", ""),
            song_payload.get("biome", ""),
            song_payload.get("terrain", ""),
            song_payload.get("context", ""),
            song_payload.get("pedagogicalUse", ""),
            song_payload.get("personalReason", ""),
            song_payload.get("lyrics", ""),
        ]
        query_text = " ".join(str(p or "") for p in parts).strip()
        query_norm = normalize_text(query_text)
        query_lower = unicodedata.normalize("NFC", query_text).lower()
        query_tokens = tokenize(query_text)
        if not query_tokens:
            return []

        active_tags = [t for t in catalog if t.get("isActive", True)]
        if not active_tags:
            return []

        tag_docs = {}
        tag_meta = {}
        for tag in active_tags:
            code = tag["code"]
            tag_meta[code] = tag
            extra_map = TAG_TRANSLATIONS.get(code) or {}
            extra_text = " ".join(f"{lbl} {defn}" for lbl, defn in extra_map.values())
            base_text = " ".join([
                tag.get("label_es", ""), tag.get("label_en", ""), tag.get("label_pt", ""),
                tag.get("def_es", ""), tag.get("def_en", ""), tag.get("def_pt", ""),
                tag.get("keywords", ""),
                extra_text,
                MULTILINGUAL_SYNONYMS.get(code, ""),
            ])
            tag_docs[code] = tokenize(base_text)

        for ex in (approved_examples or []):
            ex_text = " ".join([
                ex.get("title", ""), ex.get("locality", ""), ex.get("biome", ""),
                ex.get("terrain", ""), ex.get("context", ""), ex.get("pedagogicalUse", ""),
                ex.get("lyrics", ""),
            ])
            ex_tokens = tokenize(ex_text)
            if not ex_tokens:
                continue
            for code in ex.get("tagCodes", []):
                if code in tag_docs:
                    tag_docs[code].extend(ex_tokens)

        num_docs = len(tag_docs)
        df = {}
        for tokens in tag_docs.values():
            for tok in set(tokens):
                df[tok] = df.get(tok, 0) + 1

        idf = {tok: math.log((num_docs + 1) / (count + 1)) + 1.0 for tok, count in df.items()}

        def to_tfidf(tokens):
            if not tokens:
                return {}, 0.0
            tf = {}
            for tok in tokens:
                tf[tok] = tf.get(tok, 0) + 1
            vec = {}
            norm_sq = 0.0
            for tok, cnt in tf.items():
                w = (1.0 + math.log(cnt)) * idf.get(tok, 1.0)
                vec[tok] = w
                norm_sq += w * w
            return vec, math.sqrt(norm_sq)

        q_vec, q_norm = to_tfidf(query_tokens)
        if q_norm == 0.0:
            return []

        axis_boosts = self._compute_axis_boosts(query_norm, query_lower)
        reason_prefix = REASON_PREFIX_BY_LANG.get(target_lang, REASON_PREFIX_BY_LANG["es"])
        axis_reason = AXIS_REASON_BY_LANG.get(target_lang, AXIS_REASON_BY_LANG["es"])

        scored = []
        for code, tokens in tag_docs.items():
            d_vec, d_norm = to_tfidf(tokens)
            if d_norm == 0.0:
                continue
            dot = 0.0
            matched_terms = []
            for tok, qw in q_vec.items():
                dw = d_vec.get(tok)
                if dw:
                    dot += qw * dw
                    matched_terms.append((qw * dw, tok))
            cosine = dot / (q_norm * d_norm)
            boost = axis_boosts.get(code, 0.0)
            score = cosine + boost
            if score < 0.05:
                continue

            matched_terms.sort(reverse=True)
            top_terms = []
            for _, t in matched_terms:
                if t not in top_terms:
                    top_terms.append(t)
                if len(top_terms) == 3:
                    break

            meta = tag_meta[code]
            loc_label, _ = get_localized_tag_fields(
                code,
                target_lang,
                meta.get("label_es", code),
                meta.get("label_en", ""),
                meta.get("label_pt", ""),
                meta.get("def_es", ""),
                meta.get("def_en", ""),
                meta.get("def_pt", ""),
            )
            scored.append({
                "code": code,
                "axis": meta["axis"],
                "parentCode": meta.get("parent_code"),
                "label": loc_label,
                "score": round(score, 4),
                "confidence": min(0.99, round(score * 1.45, 2)),
                "reason": f"{reason_prefix} ({', '.join(top_terms)})" if top_terms else axis_reason,
            })

        scored_codes = {item["code"] for item in scored}
        if any(c.startswith("TONO_") for c in scored_codes) and "PAISAJE_EMOCIONES" not in scored_codes and "PAISAJE_EMOCIONES" in tag_meta:
            meta = tag_meta["PAISAJE_EMOCIONES"]
            emo_label, _ = get_localized_tag_fields(
                "PAISAJE_EMOCIONES",
                target_lang,
                meta.get("label_es", "Emociones"),
                meta.get("label_en", "Emotions"),
                meta.get("label_pt", "Emoções"),
            )
            scored.append({
                "code": "PAISAJE_EMOCIONES",
                "axis": meta["axis"],
                "parentCode": None,
                "label": emo_label,
                "score": 0.14,
                "confidence": 0.25,
                "reason": axis_reason,
            })

        scored.sort(key=lambda item: (-item["score"], item["code"]))
        return scored[:max(1, min(limit, 12))]

    @staticmethod
    def _compute_axis_boosts(query_norm: str, query_lower: str = "") -> dict:
        boosts = {}
        haystack = f"{query_norm} {query_lower}"
        rules = [
            ("TIEMPO_CAMBIO", ("antes y despues", "cambio", "ya no queda", "desaparecio", "antes era", "transformo", "before and after", "changement", "перемен", "تغير", "परिवर्तन", "变迁", "变化")),
            ("TIEMPO_MEMORIA", ("recuerdo", "memoria", "infancia", "abuelos", "cuando era", "antano", "pasado", "memoire", "enfance", "памят", "детств", "ذاكرة", "طفولة", "स्मृति", "बचपन", "记忆", "童年")),
            ("TIEMPO_FUTURO", ("futuro", "esperanza", "ojala", "manana", "sonamos", "deberia ser", "futur", "espoir", "будущее", "надежда", "مستقبل", "أمل", "भविष्य", "आशा", "未来", "希望")),
            ("ESCALA_CASA", ("en mi casa", "hogar", "cocina", "patio", "maison", "дом", "بيت", "घर", "家屋", "家庭")),
            ("ESCALA_BARRIO", ("barrio", "poblacion", "vecindario", "plaza", "caleta", "pueblito", "quartier", "район", "квартал", "حي", "मोहल्ला", "街区")),
            ("ESCALA_CIUDAD", ("ciudad", "puerto", "urbe", "metropoli", "transporte publico", "ville", "город", "مدينة", "शहर", "城市")),
            ("ESCALA_REGION", ("cuenca", "cordillera", "altiplano", "valle", "desierto", "amazonia", "patagonia", "region", "vallee", "регион", "долина", "إقليم", "وادي", "क्षेत्र", "घाटी", "区域", "流域", "山谷")),
            ("ESCALA_PAIS", ("todo el pais", "nacion", "patria", "pays", "nation", "страна", "нация", "بلد", "وطن", "देश", "राष्ट्र", "国家")),
            ("ESCALA_PLANETA", ("planeta", "mundo entero", "global", "cambio climatico", "planete", "планета", "كوكب", "पृथ्वी", "地球", "全球")),
            ("TONO_TOPOFILIA", ("amor", "orgullo", "carino", "hermoso", "querido", "alegria", "refugio", "amour", "любовь", "гордость", "حب", "حنين", "प्रेम", "स्नेह", "热爱", "依恋")),
            ("TONO_TOPOFOBIA", ("miedo", "temor", "rechazo", "destruccion", "contaminacion", "infierno", "desalojo", "angustia", "peur", "страх", "разрушение", "خوف", "رفض", "भय", "प्रदूषण", "恐惧", "污染")),
        ]
        for code, phrases in rules:
            for phrase in phrases:
                if phrase in haystack:
                    boosts[code] = boosts.get(code, 0.0) + 0.08
                    break
        return boosts
