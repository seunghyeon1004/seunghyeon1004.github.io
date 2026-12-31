// URLs, dates and publication status come from projects.mjs in both languages.
export const kindsEN={contest:'Competitions',product:'Products',auto:'Automation',research:'Research',archive:'Archive'};
const status={'공개 예정':'Coming soon','제출':'Submitted','라이브':'Live','출시':'Released','공개':'Published','운영 중':'Active','보관':'Archived','종료':'Closed'};
const labels={'시연 영상 보기':'Watch the demo','라이브 열기':'Open project','시연 영상':'Watch the demo','저장소':'View source','저장소 보기':'View source','Google Play에서 보기':'View on Google Play','앱 소개 페이지':'App overview','비교 영상 보기':'Compare results','만든 영상':'Watch the clip','영어 연재':'Read the series','네이버 블로그':'Naver Blog','영어 블로그':'English blog','만든 영상 예시':'Sample video','당시 대시보드':'Archived dashboard','웹 버전 저장소':'Web version source',Devpost:'Devpost'};
const content={
  nunchi:[
    'Nunchi','Recall Claude Code decisions and their reasons in a new Codex chat.',
    ['I’m building Nunchi because I kept repeating the same background every time I opened a new chat. It saves decisions, reasons and next steps in files you can search with a short clue.',
    'Claude Code and Codex can read the same notes. A private Git repository keeps the notes in sync between computers. A local edition is also in development for people who work on one machine.',
    'Sync covers the notes. Move your working files separately and start a new conversation on the other machine.'],
    [['Tools','Claude Code and Codex'],['What carries over','Decisions, reasons and next steps'],['Storage','Private Git or local files']]
  ],
  mureobopseo:[
    'Mureobopseo','Ask about a Jeju neighbourhood in Korean and verify the figures.',
    ['Residents can pick a district on a map or ask a question. The app pulls the relevant data from Jeju Data Hub, runs the calculation in code and returns a short answer in Korean.',
    'Each answer shows how the app interpreted the question and whether the figures match the calculation. When the data cannot answer a question, the app suggests topics it can cover.'],
    [['Event','Jeju AI & Big Data AI Agent Challenge'],['Sources','8 datasets from Jeju Data Hub'],['Coverage','43 districts'],['Numerical checks','200 of 200 figures matched across 29 sample answers']]
  ],
  seance:[
    'Séance','Trace a line of code back to the commits that explain it.',
    ['Séance traces commits that touched the selected line, builds an evidence log and writes a response in the voice of the original author.',
    'A separate checker verifies each commit hash and quotation against the actual history. It drops unsupported citations and explains why.'],
    [['Event','Kiroween 2026, Costume Contest'],['Verification','Checks commit hashes and quotes against Git'],['Built with','Kiro']]
  ],
  page100:[
    'Page 100','Browse today’s news and weather with three-digit teletext page numbers.',
    ['I recreated the constraints of a teletext screen for news, weather, exchange rates, earthquakes and lunar phases.',
    'A validator checks every screen against the format. The pages also work with JavaScript off.'],
    [['Event','Kiroween 2026, Resurrection'],['Format','40 columns, 24 rows, 8 colours'],['Scope','30 pages across 43 screens'],['Initial transfer','11,515 bytes'],['Unit and property tests','1,211']]
  ],
  'make-dinner':[
    'Make Dinner','Turn several recipes into one schedule so everything finishes together.',
    ['I borrowed dependency scheduling from software build systems. The planner works out start times from the number of burners, ovens and cooks.',
    'If the roast needs longer, it recalculates only the affected steps and updates the serving time.'],
    [['Event','Kiroween 2026, Frankenstein'],['Sample dinners','5'],['Sunday roast','4 dishes, 17 steps, 1 hour 55 minutes'],['Specification tasks','230 of 230 completed']]
  ],
  'bare-bones':[
    'Bare Bones','Turn a decision table into a questionnaire and catch conflicting rules.',
    ['The engine picks a short path through the questions in a table, such as where to recycle an item.',
    'I used the same engine to build a recycling guide and a licence picker. Only three files differ between the two apps.'],
    [['Event','Kiroween 2026, Skeleton Crew'],['Recycling','960 combinations, 33 rules, no gaps or conflicts'],['Licence picker','32 combinations, 7 rules, no gaps or conflicts'],['Files that differ','3']]
  ],
  heirloom:[
    'Heirloom','A Solana devnet prototype for inheritance after missed check-ins.',
    ['The owner deposits test SOL and sets the shares for each beneficiary. If check-ins stop, beneficiaries can claim their share after the grace period.',
    'Claude writes reminders and explains proposed transactions before signing. It cannot move funds or reset the timer.'],
    [['Event','MLH Solana Hackathon'],['Network','Solana devnet with test SOL'],['Scope','Experimental prototype with no legal standing as a will']]
  ],
  pathfinder:[
    'Pathfinder','I reproduced the 1997 Mars Pathfinder scheduling bug on QNX 8.0.',
    ['The tool reads QNX kernel traces, explains what failed and suggests a fix. Every claim points to the trace events behind it.',
    'It connects priority inversion, message deadlocks and missed deadlines in a single-file timeline report.'],
    [['Event','QNX Hackathon, Developer Tooling'],['Test environment','Real traces recorded in a QNX SDP 8.0 VM'],['Detection','Priority inversion, deadlocks, missed deadlines and CPU starvation']]
  ],
  handover:[
    'Handover','Turn scattered Jira issues and Confluence decisions into a handover.',
    ['The app reads Jira and Confluence activity to find gaps in team knowledge. It gathers open tasks, decisions buried in comments and people who can help.',
    'A person reviews the handover before it publishes a Confluence page and creates follow-up issues in Jira.'],
    [['Event','Atlassian Codegeist 2026'],['Platform','Forge, Rovo agents and MCP'],['Demo data','74 issues, 14 documents and 5 fictional people']]
  ],
  footnote:[
    'Footnote','Share an AI answer’s fee with the authors it cites.',
    ['The prototype assigns $0.25 to $1 per answer and splits the fee by contribution. A ledger holds a share for an unregistered author until they prove ownership.',
    'The system flags payment instructions embedded in cited pages and records them on the receipt. I added a NEAR testnet flow for the second hackathon.'],
    [['Events','PayPal and NEAR hackathons'],['Payments','PayPal sandbox and NEAR testnet'],['Licence','MIT']]
  ],
  roadschool:[
    'Roadschool','A voice-based learning prototype for children travelling in the back seat.',
    ['It asks questions about places along the route. Children answer by voice while the car is moving. Touch controls work only when the car stops.',
    'The prototype simulates the drive from Jamsil to Gyeongpo and shows parents a map of what their children learned.'],
    [['Event','Hyundai Motor Group in-car app competition'],['Format','Web prototype with simulated driving'],['Route','Jamsil, Seoul to Gyeongpo, Gangneung']]
  ],
  olpark30:[
    'Olympic Park in 30 minutes','A walk through Seoul’s Olympic Park while the post-concert parking queue clears.',
    ['I used public data to estimate exit delays after a show and recommend a walk that fits the wait.',
    'This mobile web app uses precomputed results and fetches current parking counts from the public service.'],
    [['Event','KSPO public data competition'],['Sources','Public parking records and performance listings'],['Format','Static web app']]
  ],
  'thesis-redteam':[
    'Thesis Red Team','Recalculate the assumptions in an investment thesis against the original SEC filings.',
    ['The checker uses code to verify facts such as buybacks, share counts and net income directly from filings. It uses neither price data nor a language model.',
    'An unresolved assumption blocks report submission. The tool keeps a permanent record of the checks.'],
    [['Event','KIC AI Agent competition'],['Source','SEC EDGAR filings available by the cut-off date'],['Implementation','Python standard library']]
  ],
  pawrelay:[
    'PawRelay','An Android log for sharing pet care across a household.',
    ['Family members can record meals, water, medication, walks, toilet breaks, symptoms and vet visits for the next caregiver.',
    'I built the app and its backend, released it on Google Play and handled privacy notices and account deletion.'],
    [['Distribution','Google Play'],['Release record, 8 August 2026','Version 38 offered in 177 countries and regions'],['Scope','App, backend and policy pages']]
  ],
  mesh:[
    'Video on four Mac minis','Four Mac minis share one video model over Thunderbolt.',
    ['Six Thunderbolt 5 cables connected four M4 Pro Mac minis. I split the MiniMax H3 video model across the machines.',
    'The goal was a 30-second clip without overloading any one Mac. I published the scripts, timing results and the issues I ran into.'],
    [['Hardware','4 M4 Pro Mac minis with 24 GB each'],['3-second clip, 1 Mac','338.2 s'],['3-second clip, 2 Macs','209.0 s'],['3-second clip, 3 Macs','164.8 s']]
  ],
  f301:[
    'F301','A rejected trading strategy, published with the losses and the calculations intact.',
    ['I tested a US leveraged ETF strategy and rejected it. An independent recalculation from the raw data confirmed the numbers.',
    'I kept the research reproducible so others can check where the strategy failed.'],
    [['Trades','190'],['Compound return','−24.24%'],['Holding UPRO over the same period','+26.40%'],['Independent recalculation mismatches','0']]
  ],
  'blog-auto':[
    'Blog publishing','Each article starts with primary sources and goes through review before publication.',
    ['The workflow separates topic selection, sourcing, writing and review. It publishes in Korean on Naver and in English on Blogger.',
    'When publishing fails, it records the cause so I can repeat the check with the original input. The posts are public and the code is private.'],
    [['Publishing','Naver Blog and Blogger'],['Code','Private']]
  ],
  'video-pipeline':[
    'Video production pipeline','A script drives screen footage, captions, narration and effects.',
    ['I combine screen recordings and scripts with programmed cursor movement, zooms, captions and narration. I render each input twice and compare the results.',
    'This pipeline produced the hackathon demos on this site. It checks for single-frame flicker, audio levels and subtitle timing.'],
    [['Rendering','HyperFrames, Remotion and FFmpeg'],['Checks','Repeatability, flicker and audio levels'],['Code','Private']]
  ],
  skillsets:[
    'Claude Code skillsets','A bilingual technical preview for selecting and connecting Claude Code skills.',
    ['The system reviews package metadata and generates repeatable routing decisions for incoming requests.',
    'The project stopped at technical preview. All 20 routes remain on hold for review. None were marked executable.'],
    [['Stage','Technical preview'],['Routes','All 20 held for review'],['Code','Archived']]
  ],
  'handoff-proof':[
    'Handoff Proof','Run a Python project from scratch and package the test results.',
    ['A local model proposes how to run the project. A person approves the plan before the tool runs it in a fresh folder and virtual environment.',
    'Even a successful exit code fails the check if the output is wrong. This prototype has no customer or sales track record.'],
    [['Event','DEV Hacktoberfest Open Source AI Challenge'],['Model','Local Qwen without a cloud key'],['Implementation','Python standard library']]
  ],
  krx:[
    'KRX screener and bot','My Korean stock screener and trading bot, retired in May 2026.',
    ['I built and operated the screener and real-time trading bot. The original dashboard is still available as an archive.',
    'All operations ended on 7 May 2026. The source is stored privately.'],
    [['Closed','7 May 2026'],['Code','Private archive']]
  ],
  'trading-lab':[
    'Trading experiments','I tested several trading bots and rejected every strategy.',
    ['I evaluated Bitcoin signals, prediction markets, funding rates and price differences across decentralised exchanges using the same criteria.',
    'My November 2026 review found no strategy with proven profitability. I kept the results for reference.'],
    [['November 2026 review','0 strategies with proven profitability'],['Code','Private archive']]
  ],
  'waning-moon':[
    'Oath of the Waning Moon','A dark fantasy action game I stopped developing in October 2026.',
    ['The game combined exploration, equipment collection and a branching story. I moved from a web build to Unity for mobile.',
    'Development ended before I completed playthrough and device testing.'],
    [['Event','OpenAI Game Builders Seoul, Track 1'],['Closed','19 October 2026'],['Archive','Design notes, decisions and 308 screenshots']]
  ],
  'history-exam':[
    'Korean history practice exam','A browser-based practice session for the Korean History Proficiency Test.',
    ['A static page opens straight into the questions so learners can practise in the exam format.'],
    [['Format','Static web page']]
  ],
  'rl-swarm':[
    'RL-Swarm for Mac','A public script for setting up RL-Swarm on a Mac.',
    ['I collected the installation and performance tuning steps in a reusable script.'],
    [['Published','May 2025']]
  ]
};
export function toEnglish(p){
  const copy=content[p.slug];
  if(!copy||!status[p.status]) throw Error('Add English project or status for '+p.slug);
  const [name,line,body,facts]=copy;
  const notes={
    '무료 호스팅이라 처음 접속할 때는 1분쯤 걸릴 수 있어요.':'The free hosting service may take about a minute to wake up.',
    '투자 권유가 아니고, 실거래 시스템도 아니에요.':'Research only. No live trading or investment advice.',
    '투자 권유가 아니에요.':'For research only. This is not investment advice.'
  };
  if(p.note&&!notes[p.note])throw Error('Add English note for '+p.slug);
  const note=notes[p.note]||null;
  const links=p.links.map(([title,url])=>{
    if(!labels[title]) throw Error('Translate link '+title);
    return [labels[title],url];
  });
  return {...p,name,line,body,facts,note,links,status:status[p.status]};
}
