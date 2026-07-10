import chromadb
from sentence_transformers import SentenceTransformer

# Load a lightweight, fast sentence transformer model
model = SentenceTransformer('all-MiniLM-L6-v2')

# Mock Knowledge Base (In production this would be generated from DB records)
KNOWLEDGE_BASE = [
    {"id": "loc_1", "type": "location", "name": "California", "text": "California state active wildfires and forests"},
    {"id": "loc_2", "type": "location", "name": "Amazon", "text": "Amazon basin rainforest south america"},
    {"id": "loc_3", "type": "location", "name": "Yosemite", "text": "Yosemite National Park California high risk"},
    
    {"id": "fire_1", "type": "wildfire", "name": "Complex Fire Alpha", "text": "Complex Fire Alpha burning in north east California"},
    {"id": "fire_2", "type": "wildfire", "name": "Ridge Blaze", "text": "Ridge Blaze active fire in Yosemite area"},
    
    {"id": "intent_weather", "type": "intent", "name": "weather", "text": "weather temperature humidity wind speed climate conditions"},
    {"id": "intent_resources", "type": "intent", "name": "resources", "text": "recommend fire engines helicopters drones firefighters resources water tankers"},
    {"id": "intent_evac", "type": "intent", "name": "evacuation", "text": "evacuation routes villages hospitals danger safety"},
    {"id": "intent_predict", "type": "intent", "name": "prediction", "text": "predict wildfire spread forecast tomorrow next 24 hours hotspot"},
]

# Initialize ChromaDB in-memory client
chroma_client = chromadb.Client()
collection = chroma_client.create_collection(name="wildfire_knowledge")

# Insert documents into ChromaDB
documents = [item["text"] for item in KNOWLEDGE_BASE]
ids = [item["id"] for item in KNOWLEDGE_BASE]
metadatas = [{"type": item["type"], "name": item["name"]} for item in KNOWLEDGE_BASE]
embeddings = model.encode(documents).tolist()

collection.add(
    ids=ids,
    embeddings=embeddings,
    metadatas=metadatas,
    documents=documents
)

def semantic_search(query: str, top_k: int = 3):
    """
    Search the ChromaDB index using the query string.
    Returns the top_k matching documents with their confidence scores.
    """
    query_embedding = model.encode([query]).tolist()
    
    # query ChromaDB
    results = collection.query(
        query_embeddings=query_embedding,
        n_results=top_k
    )
    
    parsed_results = []
    if results['ids'] and len(results['ids'][0]) > 0:
        for i in range(len(results['ids'][0])):
            # Chroma returns distances (lower is closer). Let's mock a confidence score.
            distance = results['distances'][0][i]
            confidence = max(0.0, 1.0 - (distance / 2.0)) # rough normalization
            
            # Reconstruct the original mock object
            match = {
                "id": results['ids'][0][i],
                "type": results['metadatas'][0][i]["type"],
                "name": results['metadatas'][0][i]["name"],
                "text": results['documents'][0][i]
            }
            
            parsed_results.append({
                "match": match,
                "confidence": round(confidence, 3),
                "distance": distance
            })
            
    return parsed_results
