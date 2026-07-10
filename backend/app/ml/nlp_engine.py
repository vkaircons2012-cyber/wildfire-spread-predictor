import spacy

try:
    nlp = spacy.load("en_core_web_sm")
except OSError:
    # Fallback if model isn't downloaded yet
    import spacy.cli
    spacy.cli.download("en_core_web_sm")
    nlp = spacy.load("en_core_web_sm")

def extract_entities(query: str):
    """
    Extracts Named Entities (GPE, LOC, ORG, DATE) using spaCy.
    """
    doc = nlp(query)
    entities = {}
    
    for ent in doc.ents:
        if ent.label_ in ["GPE", "LOC"]:
            entities["location"] = ent.text
        elif ent.label_ == "DATE":
            entities["time"] = ent.text
        elif ent.label_ == "ORG":
            entities["organization"] = ent.text
            
    # Naive extraction for demo purposes
    if "fire" in query.lower() or "wildfire" in query.lower():
        entities["subject"] = "wildfire"
        
    return entities

def parse_intent(query: str, semantic_results: list):
    """
    Combines spaCy NER with FAISS semantic search results to form a final intent.
    """
    entities = extract_entities(query)
    
    primary_intent = "search"
    locations = []
    fires = []
    
    # Process semantic results
    for res in semantic_results:
        match = res["match"]
        # Only consider high confidence matches
        if res["confidence"] > 0.4:
            if match["type"] == "intent" and primary_intent == "search":
                primary_intent = match["name"]
            elif match["type"] == "location":
                locations.append(match["name"])
            elif match["type"] == "wildfire":
                fires.append(match["name"])
                
    # Override with NER location if found and no semantic location matched
    if "location" in entities and not locations:
        locations.append(entities["location"])
        
    return {
        "intent": primary_intent,
        "entities": entities,
        "matched_locations": locations,
        "matched_fires": fires,
        "confidence": semantic_results[0]["confidence"] if semantic_results else 0.0
    }
