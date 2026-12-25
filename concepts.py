"""Build a small local phrase vocabulary from the same MiniLM encoder used by Atlas.
Run from the portfolio with Atlas ai/ on PYTHONPATH. No job data needed."""
from benchmark import encode
import json
import numpy as np
from pathlib import Path
skills={
'RAG':['retrieve relevant documents','semantic document search','vector database search','belge arama','vektör tabanlı arama','anlamsal bilgi erişimi'],
'Machine Learning':['predict future demand','time series forecasting','train predictive models','talep tahmini','zaman serisi tahmini','model eğitimi'],
'Observability':['monitor service latency','distributed tracing','application monitoring','servis izleme','dağıtık izleme','gecikme ölçümü'],
'SQL':['relational database queries','database query optimization','relational data reporting','veritabanı sorguları','sorgu optimizasyonu','ilişkisel veri tabanı'],
'Kubernetes':['container orchestration','manage container clusters','orchestrate container workloads','konteyner orkestrasyonu','konteyner kümeleri'],
}
def vec(s):return np.round(encode(s)*1000).astype(int).tolist()
words=sorted({w for phrases in skills.values() for p in phrases for w in p.split() if len(w)>2})
Path('concepts.js').write_text('const concepts='+json.dumps(dict(terms={w:vec(w) for w in words},anchors={k:[vec(p) for p in v] for k,v in skills.items()}),ensure_ascii=False)+';',encoding='utf8')

