// What the demos, the skills globe and the assistant know. Change a fact here and all of them update.
// Every number comes from the README, dashboard or code of the project it belongs to.

{
const GH = 'https://github.com/Syed-Abdullah-Hassan-Zaidi0/';
const LIVE = 'https://syed-abdullah-hassan-zaidi0.github.io/';

const PROJECTS = [
  {
    id: 'docs', page: 'askYourDocuments', cat: 'AI apps', name: 'Ask Your Documents',
    line: 'Ask a PDF a question and get a short answer with the document and page number.',
    figure: '34 of 35', figureText: 'test questions where the correct page came first. Before reranking it was 24.',
    points: [
      'Hybrid search joins meaning (embeddings) with keywords (BM25), then Gemini picks the best 5 of 20 passages.',
      'Code checks the sources and every number before an answer is shown.',
      'Written in plain Python, without LangChain or a vector database.',
    ],
    tech: ['Python', 'RAG', 'Google Gemini', 'NumPy', 'BM25', 'Streamlit'],
    live: LIVE + 'ask-your-documents/', code: GH + 'ask-your-documents',
    more: 'It was tested on 40 questions about the Pakistan Economic Survey (9 chapters, 191 pages). The full version answered 36 of 40 correctly.',
    alias: ['ask your documents', 'documents', 'document', 'pdf', 'pdfs', 'rag', 'askdocs', 'read your doc'],
  },
  {
    id: 'data', page: 'askYourData', cat: 'AI apps', name: 'Ask Your Data',
    line: 'Ask a business question in plain English and get an answer, a chart and the SQL behind it.',
    figure: '40 of 40', figureText: 'clear test questions answered correctly. Vague questions: 14 of 15.',
    points: [
      'The AI writes the SQL, but three safety layers decide whether it may run.',
      'The database is read-only, with limits of 1,000 rows and 5 seconds.',
      'Works on the demo data (7,043 telecom customers) or on uploaded CSV and Excel files.',
    ],
    tech: ['Python', 'Text-to-SQL', 'Google Gemini', 'sqlglot', 'SQLite', 'Plotly', 'Streamlit'],
    live: LIVE + 'ask-your-data/', code: GH + 'ask-your-data',
    more: 'Its automatic tests try to delete, change and attach databases, and each attempt must be refused.',
    alias: ['ask your data', 'text to sql', 'text-to-sql', 'sql app', 'sql project', 'natural language sql'],
  },
  {
    id: 'analyst', page: 'aiAnalyst', cat: 'AI apps', name: 'Personal AI Data Analyst',
    line: 'Upload a CSV, Excel or JSON file, and real pandas code does the analysis.',
    figure: 'Private', figureText: 'by design: the live demo runs in your browser, so files stay on your device.',
    points: [
      'Suggests cleaning steps and charts without needing any AI model.',
      'Finds unusual rows with z-scores.',
      'On your own computer, a local Ollama model can turn custom questions into Python.',
    ],
    tech: ['Python', 'pandas', 'SciPy', 'Matplotlib', 'Ollama', 'Streamlit'],
    live: LIVE + 'Personal-AI-Data-Analyst/', code: GH + 'Personal-AI-Data-Analyst',
    more: 'The answers come from code that runs on the data. The language model only helps to write that code.',
    alias: ['personal ai data analyst', 'ai data analyst', 'personal ai', 'ollama app', 'local llm'],
  },
  {
    id: 'churn', page: 'telecom', cat: 'Customer analytics', name: 'Telecom Churn Prediction',
    line: 'Finds which telecom customers may leave, and which of them are worth contacting.',
    figure: '863', figureText: 'current customers worth a retention call, out of 7,043.',
    points: [
      'Logistic regression with a lower decision threshold, so fewer leaving customers are missed.',
      'A profit rule decides who to contact, because every call costs money.',
      'A dashboard shows the contact list, highest expected profit first.',
    ],
    tech: ['Python', 'scikit-learn', 'Seaborn', 'SQL', 'Power BI'],
    live: LIVE + 'telecom-churn-analytics/', code: GH + 'telecom-churn-analytics',
    more: 'It uses the public Telco Customer Churn dataset. Month-to-month customers leave most often: 43%, against 3% on two-year contracts.',
    alias: ['telecom churn', 'churn', 'telecom', 'retention'],
  },
  {
    id: 'upsell', page: 'upsell', cat: 'Customer analytics', name: 'Customer Upsell Analytics',
    line: 'Picks the best add-on to offer each telecom customer, and who to contact first.',
    figure: '3,492', figureText: 'customers scored, 1,318 of them high priority.',
    points: [
      'One logistic regression for each of the six add-ons, checked with 5-fold cross-validation.',
      'Average AUC is 0.765, better than the decision tree at 0.747.',
      'High-priority customers are worth about $7,420 a month in expected added revenue.',
    ],
    tech: ['Python', 'scikit-learn', 'SQLite', 'Power BI'],
    live: LIVE + 'Revenue-Focused-Customer-Upsell-Analytics/', code: GH + 'Revenue-Focused-Customer-Upsell-Analytics',
    more: 'The revenue is an estimate for ranking customers, not a forecast. The next step would be a small test campaign.',
    alias: ['customer upsell', 'upsell', 'revenue', 'add-on', 'addon'],
  },
  {
    id: 'saas', page: 'saas', cat: 'Customer analytics', name: 'SaaS User Analytics',
    line: 'Groups software users by behaviour to find the ones ready to upgrade.',
    figure: '3 groups', figureText: 'of users found with K-Means. This project uses simulated data.',
    points: [
      'SQL with CTEs, window functions and cohorts for revenue per user and retention.',
      'K-Means groups the users, and Isolation Forest marks the unusual ones.',
      'A Power BI dashboard shows revenue and feature use for each plan.',
    ],
    tech: ['Python', 'scikit-learn', 'SQLite', 'Power BI'],
    live: LIVE + '-SaaS-User-Analytics-Upsell-Strategy/', code: GH + '-SaaS-User-Analytics-Upsell-Strategy',
    more: 'The data was generated in Python for practice. It does not describe a real company.',
    alias: ['saas', 'user analytics', 'segmentation', 'cluster', 'clustering'],
  },
  {
    id: 'flood', page: 'flood', cat: 'Software', name: 'Floodscape',
    line: 'Maps flooded land in Larkana, Sukkur and Shikarpur from satellite radar images.',
    figure: '70,728 ha', figureText: 'of flooded land mapped in Shikarpur for the 2022 flood.',
    points: [
      'Compares Sentinel-1 radar images from before and after a flood.',
      'Estimates the people, cropland and built-up land inside the water.',
      'Creates a PDF report with maps, figures, method and limits.',
    ],
    tech: ['.NET Blazor', 'SQL Server', 'Sentinel-1', 'Leaflet', 'three.js'],
    code: GH + 'FloodScape',
    more: 'Final year project at Air University. The results are satellite estimates and were not checked on the ground.',
    alias: ['floodscape', 'flood', 'floods', 'satellite', 'fyp', 'final year project', 'sindh'],
  },
  {
    id: 'aqi', page: 'airquality', cat: 'Dashboards', name: 'US Air Quality Index',
    line: 'Four decades of air quality in the United States, by region and over time.',
    figure: '1980–2022', figureText: 'of daily air quality readings, cleaned and compared.',
    points: [
      'Data cleaned with pandas.',
      'Trends compared between regions and years.',
      'Results shown in an interactive dashboard.',
    ],
    tech: ['Python', 'pandas', 'SQL', 'Power BI'],
    live: LIVE + 'AirQualityIndexUsa/', code: GH + 'AirQualityIndexUsa',
    more: 'The data is a public Kaggle dataset.',
    alias: ['air quality', 'aqi', 'pollution'],
  },
  {
    id: 'adidas', page: 'adidas', cat: 'Dashboards', name: 'Adidas Sales Dashboard',
    line: 'Shows where Adidas sales in the US come from: region, product and retailer.',
    figure: 'Power BI', figureText: 'dashboard for sales, product, region and retailer performance.',
    points: [
      'Data cleaned and prepared in Excel.',
      'Compares time, region, product and retailer.',
      'Built for people who need the answer, not the spreadsheet.',
    ],
    tech: ['Excel', 'Power BI'],
    live: LIVE + 'Adidas-Sales/', code: GH + 'Adidas-Sales',
    more: '',
    alias: ['adidas', 'sales dashboard', 'sales'],
  },
  {
    id: 'nest', page: 'nestfind', cat: 'Software', name: 'NestFind',
    line: 'A desktop app that helps students find a hostel in Islamabad.',
    figure: 'C++ & Qt', figureText: 'desktop app from a university semester.',
    points: [
      'Search by budget, area and hostel type.',
      'Shows full details for each hostel.',
      'Saves the student’s booking interest.',
    ],
    tech: ['C++', 'Qt'],
    code: GH + 'Hostel-Management-System-',
    more: '',
    alias: ['nestfind', 'hostel', 'nest find', 'c++', 'qt'],
  },
];

// Skills on the globe. The code lines are shortened from the projects they name.
const SKILLS = [
  { id: 'sql', name: 'SQL', group: 'SQL & BI', text: 'Joins, CTEs and window functions to turn raw tables into answers.', used: ['data', 'upsell', 'saas'], from: 'Customer Upsell Analytics', code: `SELECT contract, COUNT(*) AS customers,
       ROUND(100.0 * AVG(priority = 'High'), 1)
         AS high_priority_pct
FROM upsell_predictions
WHERE priority <> 'Not scored'
GROUP BY contract` },
  { id: 'powerbi', name: 'Power BI', group: 'SQL & BI', text: 'Dashboards that show a manager what to do next.', used: ['churn', 'upsell', 'saas', 'aqi', 'adidas'] },
  { id: 'excel', name: 'Excel', group: 'SQL & BI', text: 'Clean and check data quickly, before it goes into a dashboard.', used: ['adidas'] },

  { id: 'pandas', name: 'pandas', group: 'Data', text: 'Clean, join, reshape and check data before anything else happens.', used: ['data', 'analyst', 'churn', 'upsell', 'saas', 'aqi'], from: 'Customer Upsell Analytics', code: `X = pd.get_dummies(base[categories], drop_first=True)
X["tenure_months"] = base["tenure_months"]` },
  { id: 'numpy', name: 'NumPy', group: 'Data', text: 'Vector maths. In the document search it compares a question with every passage in one step.', used: ['docs', 'analyst', 'churn', 'upsell'], from: 'Ask Your Documents', code: `# All vectors have length 1, so this
# gives the cosine similarity
scores = index["vectors"] @ question_vector` },
  { id: 'scipy', name: 'SciPy', group: 'Data', text: 'Statistics, such as z-scores to find rows that do not fit the rest.', used: ['analyst'], from: 'Personal AI Data Analyst', code: `z_scores = np.abs(stats.zscore(
    numeric_df, nan_policy="omit"))
mask = (z_scores > 3).any(axis=1)` },
  { id: 'sqlite3', name: 'sqlite3', group: 'Data', text: 'Run SQL from Python. The AI apps open the database read-only.', used: ['data', 'upsell', 'saas'], from: 'Ask Your Data', code: `address = Path(database).resolve().as_uri() + "?mode=ro"
connection = sqlite3.connect(address, uri=True)` },
  { id: 'matplotlib', name: 'Matplotlib', group: 'Data', text: 'Charts for reports and for the analysis app.', used: ['analyst', 'churn', 'upsell', 'saas'] },
  { id: 'seaborn', name: 'Seaborn', group: 'Data', text: 'Quick statistical charts while exploring new data.', used: ['churn'], from: 'Telecom Churn Prediction', code: `sns.countplot(x='Contract', hue='Churn', data=df)` },
  { id: 'plotly', name: 'Plotly', group: 'Data', text: 'Interactive charts. The app picks the chart type that fits the result.', used: ['data'], from: 'Ask Your Data', code: `figure = go.Figure(go.Scatter(
    x=data[label], y=data[value],
    mode="lines+markers" if few else "lines"))` },

  { id: 'sklearn', name: 'scikit-learn', group: 'Machine learning', text: 'Pipelines, scaling, logistic regression, clustering and fair testing.', used: ['churn', 'upsell', 'saas'], from: 'Customer Upsell Analytics', code: `make_pipeline(StandardScaler(),
              LogisticRegression(max_iter=1000))` },
  { id: 'cv', name: 'Cross-validation', group: 'Machine learning', text: 'Every customer is scored by a model that has not seen them.', used: ['upsell'], from: 'Customer Upsell Analytics', code: `cv = StratifiedKFold(5, shuffle=True, random_state=42)
cross_val_predict(model, X, y, cv=cv,
                  method="predict_proba")` },
  { id: 'kmeans', name: 'K-Means', group: 'Machine learning', text: 'Groups users with similar behaviour.', used: ['saas'], from: 'SaaS User Analytics', code: `kmeans = KMeans(n_clusters=3, random_state=42)
df['cluster'] = kmeans.fit_predict(X_scaled)` },
  { id: 'iso', name: 'Isolation Forest', group: 'Machine learning', text: 'Marks unusual users inside each group.', used: ['saas'], from: 'SaaS User Analytics', code: `iso = IsolationForest(contamination=0.05,
                      random_state=42)` },

  { id: 'gemini', name: 'Gemini API', group: 'AI & LLMs', text: 'Writes SQL, reranks passages and writes short answers from checked facts.', used: ['docs', 'data'], from: 'Ask Your Data', code: `from google import genai
from google.genai import types` },
  { id: 'rag', name: 'RAG', group: 'AI & LLMs', text: 'The model answers only from passages that were found first, with the page as proof.', used: ['docs'], from: 'Ask Your Documents', code: `candidates = [index["chunks"][position]
    for position in rank_hybrid(question, index)]
return rerank(question, candidates, index["api_key"])` },
  { id: 'hybrid', name: 'Hybrid search', group: 'AI & LLMs', text: 'Joins a meaning search and a keyword search (BM25) into one ranking.', used: ['docs'], from: 'Ask Your Documents', code: `for rank, position in enumerate(ranking, start=1):
    points[position] = points.get(position, 0) \\
        + 1 / (RRF_CONSTANT + rank)` },
  { id: 'sqlglot', name: 'sqlglot', group: 'AI & LLMs', text: 'Reads SQL written by the AI before it runs, and refuses anything but one SELECT.', used: ['data'], from: 'Ask Your Data', code: `statements = sqlglot.parse(sql, read="sqlite")
if not isinstance(statements[0], exp.Query):
    raise UnsafeSQLError("Only SELECT queries are allowed.")` },
  { id: 'pydantic', name: 'Pydantic', group: 'AI & LLMs', text: 'Makes the model reply in a fixed form that code can trust.', used: ['data'], from: 'Ask Your Data', code: `class SqlReply(BaseModel):
    can_answer: bool
    sql: str
    explanation: str` },
  { id: 'ollama', name: 'Ollama', group: 'AI & LLMs', text: 'Runs a language model on your own computer, so private data stays there.', used: ['analyst'], from: 'Personal AI Data Analyst', code: `ollama_path = find_ollama_executable()
if not ollama_model_exists(model):
    return f"Run \`ollama pull {model}\` first."` },

  { id: 'streamlit', name: 'Streamlit', group: 'Apps & tests', text: 'Turns the Python work into an app people can use.', used: ['docs', 'data', 'analyst'] },
  { id: 'pdfplumber', name: 'pdfplumber', group: 'Apps & tests', text: 'Reads text and tables from PDFs, page by page.', used: ['docs'], from: 'Ask Your Documents', code: `with pdfplumber.open(pdf_file) as pdf:
    for page_number, page in enumerate(pdf.pages, start=1):
        blocks = read_blocks(page)` },
  { id: 'pytest', name: 'pytest', group: 'Apps & tests', text: 'More than 100 automatic tests across the two newest AI apps, including attacks.', used: ['docs', 'data'], from: 'Ask Your Data', code: `@pytest.mark.parametrize("sql", WRITE_ATTACKS + OTHER_ATTACKS)
def test_layer_1_refuses_attacks(sql, db_path):
    with pytest.raises(UnsafeSQLError):
        run_sql(sql, db_path)` },
];

const OTHER_SKILLS = [
  ['Databases', ['SQL Server (SSMS)', 'MySQL', 'Oracle SQL', 'SQLite']],
  ['Analysis', ['Exploratory data analysis', 'Data cleaning', 'Statistical analysis', 'Churn analysis', 'Predictive modeling', 'Anomaly detection', 'Revenue optimization']],
  ['Reporting', ['Dashboards', 'KPI reporting', 'Business reporting', 'Data visualization', 'Power Query', 'Stakeholder insights']],
  ['Tools', ['Git & GitHub', 'Jupyter Notebook', 'Anaconda', 'VS Code', 'MS Office']],
  ['Working with people', ['Problem solving', 'Communication', 'Presentation', 'Collaboration', 'Client management', 'Time management', 'Adaptability', 'Attention to detail']],
];

const JOBS = [
  { role: 'Research Analyst', org: 'Silverlight Research Expert Network', when: 'Jan 2025 – Apr 2025', where: 'Remote (London, UK)', text: 'Researched industries and found experts for paid client projects, using LinkedIn, Apollo.io, ZoomInfo and Hunter.io.' },
  { role: 'Data Analyst Intern', org: 'NeoDocto Inc.', when: 'Jun 2023 – Sep 2023', where: 'Remote', text: 'Cleaned and analyzed 50,000+ records with SQL and Excel, tracked 10+ KPIs in Power BI, and automated data checks and reports with Python.' },
  { role: 'Co-Host', org: 'Airbnb', when: 'May 2025 – present', where: 'Islamabad', text: 'Manage short-term rental listings, pricing, guest messages, check-ins and reviews.' },
  { role: 'Co-Founder', org: 'Sakoon e Shama', when: 'Oct 2024 – present', where: 'Islamabad', text: 'Run an online home-fragrance brand selling in Pakistan and to the UK. Sales data showed which products to focus on.' },
];

const CONTACT = {
  email: 'sabdullahzaidi5@gmail.com',
  whatsapp: 'https://wa.me/923107111693',
  linkedin: 'https://www.linkedin.com/in/syed-abdullah-hassan-zaidi/',
  github: 'https://github.com/Syed-Abdullah-Hassan-Zaidi0',
};

// ---------- Small helpers for the other scripts ----------
// Reports a drag, and says at the end whether it was a real drag or only a click.
function onDrag(element, move, end) {
  let last = null, moved = 0;
  element.addEventListener('pointerdown', (e) => { last = e; moved = 0; });
  addEventListener('pointermove', (e) => {
    if (!last || e.pointerId !== last.pointerId) return;
    const dx = e.clientX - last.clientX, dy = e.clientY - last.clientY;
    moved += Math.abs(dx) + Math.abs(dy);
    last = e;
    move(dx, dy);
  });
  const stop = () => { if (last) { last = null; if (end) end(); } };
  addEventListener('pointerup', stop);
  addEventListener('pointercancel', stop);
  element.addEventListener('click', (e) => {
    if (moved > 8) { e.stopPropagation(); e.preventDefault(); }
  }, true);
}
const escape = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const project = (id) => PROJECTS.find((p) => p.id === id);
// Opens the same project page as the project cards
const showProject = (id, button) => window.openProjectModal(project(id).page, button);

window.Portfolio = { PROJECTS, SKILLS, OTHER_SKILLS, JOBS, CONTACT, onDrag, escape, project, showProject };
}
