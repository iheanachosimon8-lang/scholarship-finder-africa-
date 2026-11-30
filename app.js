const searchInput=document.getElementById("searchInput");
const levelFilter=document.getElementById("levelFilter");
const typeFilter=document.getElementById("typeFilter");
const cards=[...document.querySelectorAll(".opportunity-card")];
const resultCount=document.getElementById("resultCount");
const emptyState=document.getElementById("emptyState");
function filterOpportunities(){
  const query=searchInput.value.trim().toLowerCase(), level=levelFilter.value, type=typeFilter.value;
  let visible=0;
  cards.forEach(card=>{
    const text=(card.dataset.name+" "+card.dataset.tags+" "+card.textContent).toLowerCase();
    const matches=(!query||text.includes(query))&&(!level||card.dataset.level===level||card.dataset.level==="Various levels")&&(!type||card.dataset.type===type);
    card.hidden=!matches;if(matches)visible++;
  });
  resultCount.textContent=visible+" programme "+(visible===1?"profile":"profiles");
  emptyState.hidden=visible!==0;
}
document.getElementById("searchButton").addEventListener("click",filterOpportunities);
searchInput.addEventListener("input",filterOpportunities);
levelFilter.addEventListener("change",filterOpportunities);
typeFilter.addEventListener("change",filterOpportunities);
const menuToggle=document.getElementById("menuToggle"),nav=document.getElementById("mainNav");
menuToggle.addEventListener("click",()=>{const open=nav.classList.toggle("open");menuToggle.setAttribute("aria-expanded",String(open))});
nav.querySelectorAll("a").forEach(link=>link.addEventListener("click",()=>{nav.classList.remove("open");menuToggle.setAttribute("aria-expanded","false")}));
document.getElementById("year").textContent=new Date().getFullYear();
document.getElementById("interestForm").addEventListener("submit",event=>{event.preventDefault();document.getElementById("formMessage").textContent="Thanks for your interest. Email alerts will be enabled in a later release."});

const scholarshipDetails={
  "NNPC TotalEnergies National Merit Scholarship Scheme":{title:"NNPC Limited / TotalEnergies National Merit Scholarship Scheme",overview:"An annual scholarship grant for eligible first-year and second-year full-time Nigerian undergraduates at NUC-accredited universities. Check the provider portal for the current application period.",eligibility:["Nigerian citizen enrolled full-time at an NUC-accredited Nigerian university.","Certified 100-level or 200-level student at the time of application.","UTME score and CGPA requirements apply; confirm the current thresholds on the provider portal.","Students in 300 level or above and current beneficiaries of similar awards may be ineligible."],documents:"Follow the exact document checklist shown in the official online application portal.",steps:["Read the official eligibility rules carefully.","Complete the online application on the official portal.","Upload the requested supporting documents and review before submitting."],deadline:"Application dates can change. Confirm the current deadline on the official portal. Application is free; beware of anyone asking for payment.",source:"https://csr-ngscholarship.totalenergies.com/scholarships/nmss"},
  "NNPC TotalEnergies International Scholarship":{title:"NNPC Limited / TotalEnergies International Scholarship",overview:"A scholarship opportunity for eligible young Nigerian graduates to pursue master's study in France. Confirm the current cycle and course details with the provider.",eligibility:["Be a suitably qualified young Nigerian.","Degree classification and graduation-date requirements apply; check the current official call.","NYSC completion may be required.","Eligible programme areas are specified by the provider for each cycle."],documents:"Use the current official application portal checklist. Confirm all academic and NYSC evidence requirements.",steps:["Read the official programme and eligibility information.","Complete the application through the official scholarship portal only.","Upload all requested documents and submit before the deadline."],deadline:"Application dates and conditions can change. Confirm the current deadline on the provider portal. Applications are free.",source:"https://csr-ngscholarship.totalenergies.com/scholarships/tis"},
  "Commonwealth Shared Scholarships 2027":{title:"Commonwealth Shared Scholarships 2027/28",overview:"Scholarships for eligible students from Commonwealth countries, including Nigeria, to study approved master's courses at participating UK universities.",eligibility:["Be a citizen of or have refugee status in an eligible Commonwealth country, including Nigeria, and meet residence requirements.","Hold an undergraduate honours degree at the required level for the chosen course.","Be unable to afford UK study without the scholarship.","Meet the specific course and participating-university requirements."],documents:"Prepare academic transcripts, references and identity/citizenship evidence. Check the CSC guidance and the selected university's own requirements.",steps:["Choose an approved master's course at a participating UK university.","Apply to the university and follow its admissions process.","Complete the CSC Central application and submit all required documents by the deadline."],deadline:"Check the CSC and participating university pages for the active application deadline.",source:"https://cscuk.fcdo.gov.uk/scholarships/commonwealth-shared-scholarships-applications"},
  "Federal Government Nigerian Scholarship Award":{title:"Federal Government Nigerian Scholarship Award",overview:"The Federal Ministry of Education scholarship portal is the official place to check announcements and application calls. This listing does not claim that a current application round is open.",eligibility:["Eligibility varies by award and application cycle.","Read the official notice for eligible study levels, institutions, academic requirements and required documents."],documents:"Use only the document list published in the relevant official call for applications.",steps:["Visit the Federal Ministry of Education scholarship portal.","Check whether a current application notice is published.","Follow only the instructions and deadlines in that official notice."],deadline:"No current deadline is confirmed in this listing. Check the official portal for the next application call.",source:"https://scholarship.education.gov.ng/"}
};
const dialog=document.getElementById("detailsDialog"),detailsTitle=document.getElementById("detailsTitle"),detailsContent=document.getElementById("detailsContent"),officialLink=document.getElementById("detailsOfficialLink");
function openDetails(card){
  const data=scholarshipDetails[card.dataset.name];
  if(!data){detailsTitle.textContent=card.querySelector("h3").textContent;detailsContent.textContent="Details are being prepared. Please use the official provider link on this card.";officialLink.href=card.querySelector(".card-bottom a").href;dialog.showModal();return;}
  detailsTitle.textContent=data.title;detailsContent.replaceChildren();
  const addSection=(heading,body)=>{const section=document.createElement("section");section.className="detail-section";const h=document.createElement("h3");h.textContent=heading;section.append(h);if(Array.isArray(body)){const ul=document.createElement("ul");body.forEach(item=>{const li=document.createElement("li");li.textContent=item;ul.append(li)});section.append(ul)}else{const p=document.createElement("p");p.textContent=body;section.append(p)}detailsContent.append(section)};
  addSection("Programme overview",data.overview);addSection("Eligibility checklist",data.eligibility);addSection("Documents to prepare",data.documents);addSection("How to apply",data.steps);addSection("Deadline and important notes",data.deadline);
  const note=document.createElement("p");note.className="detail-source-note";note.textContent="Recheck the official source before applying because dates and requirements can change.";detailsContent.append(note);officialLink.href=data.source;dialog.showModal();
}
document.querySelectorAll("[data-details]").forEach(button=>button.addEventListener("click",()=>openDetails(button.closest(".opportunity-card"))));
function closeDetails(){dialog.close()}
document.getElementById("closeDetails").addEventListener("click",closeDetails);
document.getElementById("closeDetailsBottom").addEventListener("click",closeDetails);
dialog.addEventListener("click",event=>{if(event.target===dialog)closeDetails()});

// Supabase student accounts and saved scholarships
const authForm=document.getElementById("authForm"),authMessage=document.getElementById("authMessage");
const signedOut=document.getElementById("authSignedOut"),signedIn=document.getElementById("authSignedIn");
const signedInLabel=document.getElementById("signedInLabel"),savedList=document.getElementById("savedList");
let supabaseClient=null,currentUser=null,savedNames=new Set();
if(window.supabase&&window.SCHOLARSHIP_SUPABASE_URL&&window.SCHOLARSHIP_SUPABASE_PUBLISHABLE_KEY){
  supabaseClient=window.supabase.createClient(window.SCHOLARSHIP_SUPABASE_URL,window.SCHOLARSHIP_SUPABASE_PUBLISHABLE_KEY);
  supabaseClient.auth.getSession().then(({data})=>setUser(data.session?.user||null));
  supabaseClient.auth.onAuthStateChange((_event,session)=>setUser(session?.user||null));
}else if(authMessage){authMessage.textContent="Student accounts are temporarily unavailable. Please try again later."}
function setAuthMessage(message,isError=false){authMessage.textContent=message;authMessage.classList.toggle("error",isError)}
async function setUser(user){
  currentUser=user;signedOut.hidden=!!user;signedIn.hidden=!user;
  document.querySelectorAll("[data-save]").forEach(button=>button.disabled=!user);
  if(user){signedInLabel.textContent="Signed in as "+user.email;await loadSaved()}else{savedNames.clear();renderSaved();document.querySelectorAll("[data-save]").forEach(button=>button.textContent="☆")}
}
async function loadSaved(){
  if(!supabaseClient||!currentUser)return;
  const {data,error}=await supabaseClient.from("saved_scholarships").select("scholarship_name").order("created_at",{ascending:false});
  if(error){setAuthMessage("Your account is signed in, but saved scholarships are not ready yet. Please try again after the database setup.",true);return}
  savedNames=new Set((data||[]).map(row=>row.scholarship_name));renderSaved();updateSaveButtons();
}
function renderSaved(){
  savedList.replaceChildren();
  if(!savedNames.size){const li=document.createElement("li");li.textContent="You have not saved any scholarships yet.";savedList.append(li);return}
  savedNames.forEach(name=>{const li=document.createElement("li");li.textContent=name;savedList.append(li)});
}
function updateSaveButtons(){document.querySelectorAll("[data-save]").forEach(button=>{const card=button.closest(".opportunity-card"),saved=savedNames.has(card.dataset.name);button.textContent=saved?"★":"☆";button.setAttribute("aria-label",saved?"Remove saved scholarship":"Save scholarship")})}
async function handleAuth(mode){
  if(!supabaseClient){setAuthMessage("Account service is not available yet. Refresh the page and try again.",true);return}
  const email=document.getElementById("authEmail").value.trim(),password=document.getElementById("authPassword").value;
  if(!email||password.length<8){setAuthMessage("Enter a valid email and a password of at least 8 characters.",true);return}
  setAuthMessage(mode==="signup"?"Creating your account…":"Signing in…");
  const result=mode==="signup"?await supabaseClient.auth.signUp({email,password}):await supabaseClient.auth.signInWithPassword({email,password});
  if(result.error){setAuthMessage(result.error.message,true);return}
  if(mode==="signup"&&!result.data.session){setAuthMessage("Account created. Check your email for the confirmation link, then return here to sign in.");return}
  setAuthMessage(mode==="signup"?"Your account is ready.":"You are signed in.");
}
authForm.addEventListener("submit",event=>{event.preventDefault();handleAuth("signin")});
document.getElementById("signUpButton").addEventListener("click",()=>handleAuth("signup"));
document.getElementById("signOutButton").addEventListener("click",async()=>{const {error}=await supabaseClient.auth.signOut();if(error)setAuthMessage(error.message,true);else setAuthMessage("You have signed out.")});
document.querySelectorAll("[data-save]").forEach(button=>button.addEventListener("click",async()=>{
  if(!currentUser){document.getElementById("student-account").scrollIntoView({behavior:"smooth"});setAuthMessage("Sign in or create an account before saving scholarships.");return}
  const card=button.closest(".opportunity-card"),name=card.dataset.name,link=card.querySelector(".card-bottom a").href;
  button.disabled=true;
  if(savedNames.has(name)){
    const {error}=await supabaseClient.from("saved_scholarships").delete().eq("scholarship_name",name);
    if(error)setAuthMessage("Could not remove this saved scholarship. Check the database setup.",true);else{savedNames.delete(name);setAuthMessage("Scholarship removed from your saved list.")}
  }else{
    const {error}=await supabaseClient.from("saved_scholarships").insert({scholarship_name:name,official_url:link});
    if(error)setAuthMessage("Could not save this scholarship yet. Check the database setup.",true);else{savedNames.add(name);setAuthMessage("Scholarship saved to your account.")}
  }
  renderSaved();updateSaveButtons();button.disabled=!currentUser;
}));


// Free student profile and basic scholarship matching
const matchingProfileForm=document.getElementById("matchingProfileForm");
const profileResults=document.getElementById("profileResults");
const profileStorageKey="sfa_free_student_profile_v1";
function normalizeCourse(value){
  return value.toLowerCase().replace(/[^a-z0-9 ]/g," ").replace(/\\s+/g," ").trim();
}
function courseAreas(course){
  const value=normalizeCourse(course);
  const areas=[];
  const groups={
    computing:["computer","computing","software","cyber","artificial intelligence","data science","information technology","information systems","IT","ICT","machine learning"],
    engineering:["engineering","mechanical","electrical","civil","chemical","aerospace","biomedical","renewable energy","robotics"],
    geosciences:["geology","geoscience","geophysics","earth science","petroleum geology","mining"],
    management:["management","business","administration","entrepreneurship","marketing","accounting","finance","economics","logistics","supply chain"],
    health:["health","medicine","medical","nursing","pharmacy","pharmaceutical","nutrition","veterinary","clinical","public health","biomedical science"],
    education:["education","teaching","learning","curriculum","special needs"],
    environment:["environment","climate","agriculture","agricultural","food science","conservation","sustainability","forestry","water"],
    governance:["law","politics","political science","international relations","diplomacy","security","criminology","governance","development studies","social science","human rights"]
  };
  Object.entries(groups).forEach(([area,terms])=>{
    if(terms.some(term=>value.includes(normalizeCourse(term))))areas.push(area);
  });
  return areas;
}
function assessCourse(card,profile){
  const name=card.dataset.name||"";
  const areas=courseAreas(profile.course);
  if(name.includes("National Merit Scholarship")){
    return {kind:"good",text:"Course requirement: the official NMSS page says students are supported irrespective of course of study. You must still meet its level, university, UTME and CGPA conditions."};
  }
  if(name.includes("International Scholarship")){
    const relevant=areas.some(area=>["management","engineering","geosciences"].includes(area));
    return relevant
      ? {kind:"review",text:"Potential subject-area match: the official TIS page lists Management Science, Engineering and Geosciences. Confirm that your exact programme is accepted."}
      : {kind:"caution",text:"The official TIS page lists Management Science, Engineering and Geosciences. Your course does not clearly match those broad areas; check the provider before applying."};
  }
  if(name.includes("Commonwealth Shared")){
    const relevant=areas.length>0;
    return relevant
      ? {kind:"review",text:"Potential subject-area match: the CSC publishes an approved list of specific master's courses. Check that your exact course and university appear on the official 2027/28 list."}
      : {kind:"caution",text:"The CSC scholarship is limited to approved master's courses. Your course area is not clearly identified by this basic matcher; check the official course list."};
  }
  return {kind:"unknown",text:"Course eligibility is not specified in this starter profile. Check the current official government call for your exact course and study level."};
}
function showProfileMatches(profile){
  const matching=cards.filter(card=>{
    const levelMatch=card.dataset.level===profile.level||card.dataset.level==="Various levels";
    const destinations=(card.dataset.destinations||"").split(",").map(value=>value.trim());
    const destinationMatch=profile.destination==="Any"||destinations.includes(profile.destination);
    return levelMatch&&destinationMatch;
  });
  profileResults.replaceChildren();
  const heading=document.createElement("h3");
  heading.textContent="Your basic matches";
  profileResults.append(heading);
  const summary=document.createElement("p");
  summary.className="profile-summary";
  summary.textContent="Course: "+profile.course+" · Level: "+profile.level+" · Destination: "+(profile.destination==="Any"?"Open to any destination":profile.destination);
  profileResults.append(summary);
  if(!matching.length){
    const message=document.createElement("p");
    message.textContent="We don't have a starter programme profile matching that study level and destination yet. Try choosing any destination or check back as the directory grows.";
    profileResults.append(message);
  }else{
    const list=document.createElement("ul");
    matching.forEach(card=>{
      const assessment=assessCourse(card,profile);
      const item=document.createElement("li");
      item.className="match-item match-"+assessment.kind;
      const name=document.createElement("strong");
      name.textContent=card.querySelector("h3").textContent;
      const detail=document.createElement("span");
      detail.textContent=assessment.text;
      const link=document.createElement("a");
      link.href="#opportunities";
      link.textContent="View programme profile";
      link.addEventListener("click",()=>{
        searchInput.value="";
        levelFilter.value="";
        typeFilter.value="";
        filterOpportunities();
        card.scrollIntoView({behavior:"smooth",block:"center"});
      });
      item.append(name,detail,link);
      list.append(item);
    });
    profileResults.append(list);
  }
  const note=document.createElement("p");
  note.className="profile-match-note";
  note.textContent="Results are screened by study level and destination, with a preliminary course-area check where official programme information is available. This is not a final eligibility decision or confirmation that applications are open.";
  profileResults.append(note);
  const clear=document.createElement("button");
  clear.type="button";
  clear.className="profile-clear";
  clear.textContent="Clear my profile";
  clear.addEventListener("click",()=>{
    localStorage.removeItem(profileStorageKey);
    matchingProfileForm.reset();
    profileResults.hidden=true;
    profileResults.replaceChildren();
  });
  profileResults.append(clear);
  profileResults.hidden=false;
}
matchingProfileForm.addEventListener("submit",event=>{
  event.preventDefault();
  const profile={
    course:document.getElementById("profileCourse").value.trim(),
    level:document.getElementById("profileLevel").value,
    destination:document.getElementById("profileDestination").value
  };
  if(!profile.course||!profile.level||!profile.destination)return;
  try{localStorage.setItem(profileStorageKey,JSON.stringify(profile));}
  catch(error){/* Matching still works if browser storage is unavailable. */}
  showProfileMatches(profile);
});
try{
  const savedProfile=JSON.parse(localStorage.getItem(profileStorageKey)||"null");
  if(savedProfile&&savedProfile.course&&savedProfile.level&&savedProfile.destination){
    document.getElementById("profileCourse").value=savedProfile.course;
    document.getElementById("profileLevel").value=savedProfile.level;
    document.getElementById("profileDestination").value=savedProfile.destination;
    showProfileMatches(savedProfile);
  }
}catch(error){localStorage.removeItem(profileStorageKey);}


// Free scholarship application document checklist
const checklistProgramme=document.getElementById("checklistProgramme");
const checklistItems=document.getElementById("checklistItems");
const checklistProgressText=document.getElementById("checklistProgressText");
const checklistProgressPercent=document.getElementById("checklistProgressPercent");
const checklistProgressBar=document.getElementById("checklistProgressBar");
const checklistHelper=document.getElementById("checklistHelper");
const checklistStorageKey="sfa_document_checklist_v1";
const checklistData={
  general:[
    ["identity","Passport or valid national identity document","Check the provider's accepted identity documents and validity rules."],
    ["academic","Academic certificates and transcripts","Prepare the certificates and transcripts relevant to your previous studies."],
    ["cv","Updated CV or résumé","Include your education, experience, skills and relevant achievements."],
    ["statement","Personal statement or motivation letter","Write to the scholarship's actual prompt and word limit, if required."],
    ["references","Recommendation letters or referee details","Ask referees early and follow the provider's instructions."],
    ["admission","Admission letter or proof of course application","Only required by some scholarships; check whether admission must be secured first."],
    ["citizenship","Proof of citizenship or residence","Use the exact evidence requested for the scholarship."],
    ["language","English-language or other test results","Only if required for the course or scholarship."]
  ],
  undergraduate:[
    ["identity","Passport or valid national identity document","Check the provider's accepted identity documents and validity rules."],
    ["academic","Secondary school results and certificates","Prepare WAEC, NECO or other results only as requested by the provider."],
    ["admission","University admission letter or application evidence","Some undergraduate awards require proof of current enrolment instead."],
    ["transcript","Current academic record or transcript","Relevant if you are already enrolled at a university."],
    ["statement","Personal statement or motivation letter","Follow the scholarship's prompt and word limit."],
    ["references","Recommendation or school reference","Check who is permitted to provide the reference."],
    ["citizenship","Proof of citizenship or residence","Follow the exact eligibility evidence listed in the official call."],
    ["extra","Other programme-specific evidence","For example, UTME result, CGPA or financial information, only where requested."]
  ],
  postgraduate:[
    ["identity","Passport or valid national identity document","Check the provider's accepted identity documents and validity rules."],
    ["degree","Bachelor's degree certificate","Check whether provisional certificates are accepted."],
    ["transcript","University academic transcript","Request an official copy early if your university needs processing time."],
    ["cv","Updated academic CV or résumé","Include education, work, research, volunteering and relevant achievements."],
    ["statement","Personal statement or study plan","Address the scholarship and course requirements directly."],
    ["references","Academic or professional recommendation letters","Follow the required number, format and referee instructions."],
    ["admission","Admission letter or proof of course application","Check whether you must apply to a university separately."],
    ["language","English-language or other test results","Only if required by the university or scholarship."]
  ],
  doctoral:[
    ["identity","Passport or valid national identity document","Check the provider's accepted identity documents and validity rules."],
    ["degree","Previous degree certificates","Prepare the degrees required for doctoral entry."],
    ["transcript","Academic transcripts","Include the records requested by the university or funding body."],
    ["cv","Academic CV","Include research experience, publications, presentations and relevant work."],
    ["proposal","Research proposal or statement of research interests","Follow the department's topic, length and formatting instructions."],
    ["references","Academic recommendation letters","Choose referees familiar with your academic or research work."],
    ["supervisor","Supervisor contact or acceptance, if required","Some doctoral routes require a supervisor before applying; others do not."],
    ["language","English-language or other test results","Only if required by the university or scholarship."]
  ]
};
let checklistState={};
try{checklistState=JSON.parse(localStorage.getItem(checklistStorageKey)||"{}")||{};}catch(error){checklistState={};}
function renderDocumentChecklist(){
  const type=checklistProgramme.value;
  const items=checklistData[type]||checklistData.general;
  const done=checklistState[type]||{};
  checklistItems.replaceChildren();
  items.forEach(([id,label,help])=>{
    const row=document.createElement("label");
    row.className="checklist-row";
    const input=document.createElement("input");
    input.type="checkbox";
    input.checked=!!done[id];
    input.addEventListener("change",()=>{
      if(!checklistState[type])checklistState[type]={};
      checklistState[type][id]=input.checked;
      try{localStorage.setItem(checklistStorageKey,JSON.stringify(checklistState));}catch(error){}
      updateChecklistProgress();
    });
    const copy=document.createElement("span");
    copy.className="checklist-copy";
    const title=document.createElement("strong");
    title.textContent=label;
    const description=document.createElement("small");
    description.textContent=help;
    copy.append(title,description);
    row.append(input,copy);
    checklistItems.append(row);
  });
  checklistHelper.textContent="Tick each item when you have prepared it. Your progress for this checklist is saved on this device.";
  updateChecklistProgress();
}
function updateChecklistProgress(){
  const type=checklistProgramme.value,items=checklistData[type]||checklistData.general;
  const done=checklistState[type]||{};
  const count=items.filter(item=>done[item[0]]).length;
  const percent=Math.round(count/items.length*100);
  checklistProgressText.textContent=count+" of "+items.length+" prepared";
  checklistProgressPercent.textContent=percent+"%";
  checklistProgressBar.style.width=percent+"%";
  checklistProgressBar.setAttribute("aria-valuenow",String(percent));
}
checklistProgramme.addEventListener("change",renderDocumentChecklist);
document.getElementById("checklistReset").addEventListener("click",()=>{
  if(!window.confirm("Reset the ticks for this checklist?"))return;
  checklistState[checklistProgramme.value]={};
  try{localStorage.setItem(checklistStorageKey,JSON.stringify(checklistState));}catch(error){}
  renderDocumentChecklist();
});
document.getElementById("checklistPrint").addEventListener("click",()=>window.print());
renderDocumentChecklist();

 
// Personal statement builder: creates an editable draft in the browser only.
(function initStatementBuilder(){
  const form=document.getElementById("statementForm"),wrap=document.getElementById("statementOutputWrap");
  if(!form||!wrap)return;
  const get=id=>document.getElementById(id).value.trim();
  const output=document.getElementById("statementOutput"),counter=document.getElementById("statementWordCount"),message=document.getElementById("statementMessage");
  function countWords(value){const clean=value.trim();return clean?clean.split(/\s+/).length:0;}
  function updateCount(){const total=countWords(output.value);counter.textContent=total+" "+(total===1?"word":"words");}
  form.addEventListener("submit",event=>{
    event.preventDefault();
    const scholarship=get("statementScholarship"),course=get("statementCourse"),why=get("statementWhy"),background=get("statementBackground"),goals=get("statementGoals"),impact=get("statementImpact"),prompt=get("statementPrompt");
    if(!course||!why||!background||!goals||!impact){message.textContent="Please complete the study field and all four main questions before creating your draft.";wrap.hidden=false;return;}
    const paragraphs=[];
    paragraphs.push("I am applying for "+(scholarship||"this scholarship")+" to pursue my interest in "+course+".");
    paragraphs.push(why);
    paragraphs.push(background);
    paragraphs.push("Through this opportunity, I hope to develop my knowledge and skills in "+course+". "+goals);
    paragraphs.push(impact);
    if(prompt)paragraphs.push("Application prompt and instructions to address: "+prompt);
    output.value=paragraphs.join("\n\n");
    wrap.hidden=false;message.textContent="Your first draft is ready. Edit it below to make the wording natural, specific and true to your experience.";updateCount();
    wrap.scrollIntoView({behavior:"smooth",block:"start"});
  });
  output.addEventListener("input",updateCount);
  document.getElementById("copyStatement").addEventListener("click",async()=>{
    try{await navigator.clipboard.writeText(output.value);message.textContent="Draft copied. You can paste it into your own document."; }
    catch(error){output.select();message.textContent="Select the highlighted text and copy it using your browser's Copy option.";}
  });
  document.getElementById("clearStatement").addEventListener("click",()=>{
    if(!confirm("Clear this draft and the answers in the form?"))return;
    form.reset();output.value="";wrap.hidden=true;message.textContent="";updateCount();
  });
})();

// CV builder: creates an editable CV draft in the browser only.
(function initCvBuilder(){
  const form=document.getElementById("cvForm"),wrap=document.getElementById("cvOutputWrap");
  if(!form||!wrap)return;
  const get=id=>document.getElementById(id).value.trim();
  const output=document.getElementById("cvOutput"),counter=document.getElementById("cvWordCount"),message=document.getElementById("cvMessage");
  function words(value){const clean=value.trim();return clean?clean.split(/\\s+/).length:0;}
  function updateCount(){const n=words(output.value);counter.textContent=n+" "+(n===1?"word":"words");}
  form.addEventListener("submit",event=>{
    event.preventDefault();
    const name=get("cvName"),education=get("cvEducation");
    if(!name||!education){message.textContent="Please enter your full name and education details.";wrap.hidden=false;return;}
    const lines=[name.toUpperCase()];
    const contact=[get("cvEmail"),get("cvPhone"),get("cvLocation")].filter(Boolean);
    if(contact.length)lines.push(contact.join(" | "));
    lines.push("","EDUCATION",education);
    const experience=get("cvExperience");if(experience)lines.push("","EXPERIENCE, PROJECTS & VOLUNTEERING",experience);
    const skills=get("cvSkills");if(skills)lines.push("","SKILLS",skills);
    const achievements=get("cvAchievements");if(achievements)lines.push("","AWARDS, ACHIEVEMENTS & LEADERSHIP",achievements);
    const languages=get("cvLanguages");if(languages)lines.push("","LANGUAGES",languages);
    const references=get("cvReferences");if(references)lines.push("","REFERENCES",references);
    output.value=lines.join("\\n");
    wrap.hidden=false;message.textContent="Your CV draft is ready. Review the details and tailor it to the scholarship before using it.";updateCount();
    wrap.scrollIntoView({behavior:"smooth",block:"start"});
  });
  output.addEventListener("input",updateCount);
  document.getElementById("copyCv").addEventListener("click",async()=>{
    try{await navigator.clipboard.writeText(output.value);message.textContent="CV copied. You can paste it into your document editor.";}
    catch(error){output.select();message.textContent="Select the highlighted text and use your browser's Copy option.";}
  });
  document.getElementById("clearCv").addEventListener("click",()=>{
    if(!confirm("Clear this CV draft and the details in the form?"))return;
    form.reset();output.value="";wrap.hidden=true;message.textContent="";updateCount();
  });
})();

// Free application tracker with local deadline reminders.
(function initApplicationTracker(){
  const form=document.getElementById("trackerForm"),list=document.getElementById("trackerList");
  if(!form||!list)return;
  const key="sfa_application_tracker_v1",noticeKey="sfa_deadline_notices_v1";
  const nameInput=document.getElementById("trackerName"),deadlineInput=document.getElementById("trackerDeadline");
  const stageInput=document.getElementById("trackerStage"),notesInput=document.getElementById("trackerNotes");
  const reminderInput=document.getElementById("trackerReminder"),count=document.getElementById("trackerCount");
  const alerts=document.getElementById("trackerAlerts"),enableButton=document.getElementById("enableDeadlineAlerts"),notificationStatus=document.getElementById("notificationStatus");
  const stages=["Not started","Preparing documents","Application submitted","Awaiting response","Successful","Unsuccessful"];
  let entries=[],notices=[];
  try{entries=JSON.parse(localStorage.getItem(key)||"[]");if(!Array.isArray(entries))entries=[];}catch(error){entries=[];}
  try{notices=JSON.parse(localStorage.getItem(noticeKey)||"[]");if(!Array.isArray(notices))notices=[];}catch(error){notices=[];}
  function save(){try{localStorage.setItem(key,JSON.stringify(entries));}catch(error){alert("Your browser could not save the tracker. Check available device storage.");}}
  function daysUntil(dateString){
    if(!dateString)return null;
    const parts=dateString.split("-").map(Number);
    if(parts.length!==3||parts.some(Number.isNaN))return null;
    const target=Date.UTC(parts[0],parts[1]-1,parts[2]);
    const now=new Date();const today=Date.UTC(now.getFullYear(),now.getMonth(),now.getDate());
    return Math.round((target-today)/86400000);
  }
  function deadlineText(entry){
    const days=daysUntil(entry.deadline);
    if(days===null)return "";
    if(days<0)return "Deadline passed "+Math.abs(days)+" day"+(days===-1?"":"s")+" ago";
    if(days===0)return "Deadline is today";
    return days+" day"+(days===1?"":"s")+" remaining";
  }
  function reminderEntries(){
    return entries.filter(entry=>{
      const days=daysUntil(entry.deadline),before=Number(entry.reminderDays??7);
      return days!==null&&days>=0&&before>=0&&days<=before&&!["Successful","Unsuccessful"].includes(entry.stage);
    });
  }
  function checkBrowserAlerts(){
    if(!("Notification" in window)||Notification.permission!=="granted")return;
    reminderEntries().forEach(entry=>{
      const token=entry.id+":"+entry.deadline+":"+entry.reminderDays;
      if(notices.includes(token))return;
      try{
        new Notification("Scholarship deadline reminder",{body:entry.name+" — "+deadlineText(entry)+". Open Scholarship Finder Africa to review your next step."});
        notices.push(token);localStorage.setItem(noticeKey,JSON.stringify(notices));
      }catch(error){}
    });
  }
  function render(){
    list.replaceChildren();count.textContent=entries.length+" application"+(entries.length===1?"":"s");
    alerts.replaceChildren();
    const due=reminderEntries();
    if(due.length){
      const box=document.createElement("div");box.className="tracker-alert-box";
      const title=document.createElement("strong");title.textContent="Upcoming deadline"+(due.length===1?"":"s");box.append(title);
      const ul=document.createElement("ul");
      due.forEach(entry=>{const li=document.createElement("li");li.textContent=entry.name+" — "+deadlineText(entry);ul.append(li);});
      box.append(ul);alerts.append(box);
    }else{
      const p=document.createElement("p");p.className="tracker-no-alert";p.textContent="No deadlines are within your selected reminder windows.";alerts.append(p);
    }
    if(!entries.length){const p=document.createElement("p");p.className="tracker-empty";p.textContent="No applications added yet. Add your first scholarship above.";list.append(p);return;}
    entries.forEach(entry=>{
      const card=document.createElement("article");card.className="tracker-card";
      const heading=document.createElement("div");heading.className="tracker-card-heading";
      const title=document.createElement("h4");title.textContent=entry.name;heading.append(title);
      const remove=document.createElement("button");remove.type="button";remove.className="tracker-remove";remove.textContent="Remove";remove.setAttribute("aria-label","Remove "+entry.name);
      remove.addEventListener("click",()=>{if(!confirm("Remove this application from your tracker?"))return;entries=entries.filter(item=>item.id!==entry.id);save();render();});
      heading.append(remove);card.append(heading);
      if(entry.deadline){
        const date=document.createElement("p");date.className="tracker-deadline";date.textContent="Deadline: "+new Date(entry.deadline+"T00:00:00").toLocaleDateString()+" · "+deadlineText(entry);card.append(date);
        if(daysUntil(entry.deadline)!==null&&daysUntil(entry.deadline)<=Number(entry.reminderDays??7)&&daysUntil(entry.deadline)>=0&&Number(entry.reminderDays??7)>=0&&!["Successful","Unsuccessful"].includes(entry.stage))card.classList.add("tracker-card-due");
      }
      const stageLabel=document.createElement("label");stageLabel.textContent="Progress status";stageLabel.htmlFor="stage-"+entry.id;card.append(stageLabel);
      const select=document.createElement("select");select.id="stage-"+entry.id;select.className="tracker-stage";
      stages.forEach(stage=>{const option=document.createElement("option");option.value=stage;option.textContent=stage;select.append(option);});
      select.value=stages.includes(entry.stage)?entry.stage:stages[0];
      select.addEventListener("change",()=>{entry.stage=select.value;save();render();});card.append(select);
      if(entry.notes){const notes=document.createElement("p");notes.className="tracker-notes";notes.textContent=entry.notes;card.append(notes);}
      list.append(card);
    });
  }
  form.addEventListener("submit",event=>{
    event.preventDefault();const name=nameInput.value.trim();if(!name)return;
    entries.unshift({id:Date.now().toString(36)+Math.random().toString(36).slice(2,7),name,deadline:deadlineInput.value,stage:stageInput.value,notes:notesInput.value.trim(),reminderDays:Number(reminderInput.value)});
    save();form.reset();render();checkBrowserAlerts();
  });
  enableButton.addEventListener("click",async()=>{
    if(!("Notification" in window)){notificationStatus.textContent="This browser does not support notifications. In-page reminders will still appear when you visit.";return;}
    try{
      const permission=await Notification.requestPermission();
      notificationStatus.textContent=permission==="granted"?"Browser alerts enabled. We'll check reminders when you open this page.": "Browser alerts were not enabled. In-page reminders will still appear when you visit.";
      checkBrowserAlerts();
    }catch(error){notificationStatus.textContent="Could not enable browser alerts. In-page reminders remain available.";}
  });
  if(!("Notification" in window))enableButton.hidden=true;
  else if(Notification.permission==="granted")notificationStatus.textContent="Browser alerts are enabled and checked when you visit this page.";
  render();checkBrowserAlerts();
})();