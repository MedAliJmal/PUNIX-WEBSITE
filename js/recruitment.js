(() => {
 const cfg=window.PUNIX_SUPABASE_CONFIG, $=id=>document.getElementById(id);
 const form=$('recruit-form'), signin=$('recruit-signin'), state=$('recruit-auth-state'), message=$('recruit-message');
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 if(!window.supabase||!cfg?.url||!cfg?.publishableKey){state.textContent='PUNIX account service is unavailable.';return;}
 const db=window.PUNIX_SUPABASE_CLIENT||(window.PUNIX_SUPABASE_CLIENT=window.supabase.createClient(cfg.url,cfg.publishableKey));
 const divisions={valorant_male_academy:'VALORANT — MALE ACADEMY',valorant_male_main:'VALORANT — MALE MAIN TEAM',valorant_female_academy:'VALORANT — FEMALE ACADEMY',staff:'PUNIX STAFF'};
 const positions={head_coach:'Head Coach',assistant_coach:'Assistant Coach',analyst:'Analyst',team_manager:'Team Manager',performance_coach:'Performance Coach',scout:'Scout / Talent Recruiter',social_media_manager:'Social Media Manager',content_creator:'Content Creator',video_editor:'Video Editor',graphic_designer:'Graphic Designer',community_manager:'Community Manager'};
 const statusLabels={pending:'PENDING REVIEW',reviewing:'UNDER REVIEW',interview:'INTERVIEW STAGE',accepted:'ACCEPTED',rejected:'NOT SELECTED'};
 const detailFields={
  head_coach:[['coaching_experience','Coaching experience','textarea'],['competitive_background','Competitive background','textarea'],['coaching_philosophy','Coaching philosophy','textarea']],
  assistant_coach:[['coaching_experience','Coaching experience','textarea'],['competitive_background','Competitive background','textarea'],['preferred_tasks','What can you assist with?','textarea']],
  analyst:[['analysis_experience','Analysis experience','textarea'],['analysis_tools','Tools you use','text'],['sample_reports','Links to sample reports / VOD analysis','textarea']],
  team_manager:[['management_experience','Management / team coordination experience','textarea'],['organization_skills','Organization skills','textarea']],
  performance_coach:[['performance_experience','Performance / mental coaching experience','textarea'],['methods','Methods and qualifications','textarea']],
  scout:[['scouting_experience','Scouting experience','textarea'],['talent_process','How do you identify talent?','textarea']],
  social_media_manager:[['platform_experience','Platforms and experience','textarea'],['content_strategy','Content strategy','textarea']],
  content_creator:[['content_experience','Content creation experience','textarea'],['software_skills','Software and equipment','text']],
  video_editor:[['editing_experience','Editing experience','textarea'],['software_skills','Editing software','text']],
  graphic_designer:[['design_experience','Design experience','textarea'],['software_skills','Design software','text']],
  community_manager:[['community_experience','Community management experience','textarea'],['community_approach','How would you grow and moderate our community?','textarea']]
 };
 let user=null;
 function say(text,error=false){message.textContent=text;message.className=error?'recruit-message-error':'recruit-message-success';}
 function updateDivision(){const staff=$('division').value==='staff';$('player-fields').hidden=staff;$('staff-fields').hidden=!staff;document.querySelectorAll('[data-application-type]').forEach(item=>{const active=item.dataset.applicationType===(staff?'staff':'player')&&Boolean($('division').value);item.classList.toggle('is-active',active);item.setAttribute('aria-pressed',String(active));});renderStaffDetails();}
 function renderStaffDetails(){
  const target=$('staff-detail-fields'); if(!target)return;
  const fields=detailFields[$('staff-position').value]||[];
  target.innerHTML=fields.map(([id,label,type])=>'<label>'+esc(label)+(type==='textarea'?'<textarea id="'+id+'" rows="3" maxlength="1200" placeholder="Tell us about your experience…"></textarea>':'<input id="'+id+'" maxlength="300" placeholder="Your answer">')+'</label>').join('');
 }
 async function loadApplications(){
  const {data,error}=await db.from('recruitment_applications').select('id,division,staff_position,status,created_at,updated_at').eq('user_id',user.id).order('created_at',{ascending:false});
  $('my-applications').hidden=false;
  if(error){$('application-list').textContent='Could not load application history: '+error.message;return;}
  if(!data.length){$('application-list').textContent='You have not submitted an application yet.';return;}
  $('application-list').innerHTML=data.map(a=>'<div class="application-row"><div><strong>'+esc(divisions[a.division]||a.division)+(a.staff_position?' · '+esc(positions[a.staff_position]||a.staff_position):'')+'</strong><small>'+new Date(a.created_at).toLocaleDateString()+'</small></div><span class="application-status">'+esc(statusLabels[a.status]||a.status)+'</span></div>').join('');
 }
 document.querySelectorAll('[data-application-type]').forEach(button=>button.addEventListener('click',()=>{$('division').value=button.dataset.applicationType==='staff'?'staff':'valorant_male_academy';updateDivision();$('division').focus();}));
 $('division').addEventListener('change',updateDivision);
 $('staff-position').addEventListener('change',renderStaffDetails);
 db.auth.getSession().then(async({data,error})=>{user=data?.session?.user||null;if(error||!user){state.textContent='Sign in to your PUNIX account to apply.';signin.hidden=false;return;}state.textContent='SIGNED IN · '+(user.email||'PUNIX MEMBER');form.hidden=false;const requestedType=new URLSearchParams(window.location.search).get('apply');if(requestedType==='staff')$('division').value='staff';else $('division').value='valorant_male_academy';updateDivision();await loadApplications();});
 form.addEventListener('submit',async e=>{
  e.preventDefault();if(!user){say('Please sign in before applying.',true);return;}
  const division=$('division').value,staff=division==='staff';
  if(!division){say('Choose a recruitment division.',true);return;}
  if(staff&&!$('staff-position').value){say('Choose the staff position you are applying for.',true);return;}
  const motivation=$('motivation').value.trim();if(motivation.length<20){say('Please provide at least 20 characters about your motivation.',true);return;}
  const details={};
  if(staff){(detailFields[$('staff-position').value]||[]).forEach(([id,label])=>{const value=$(id)?.value.trim();if(value)details[label]=value;});}
  const btn=$('recruit-submit');btn.disabled=true;btn.textContent='SUBMITTING…';
  const payload={user_id:user.id,division,applicant_name:user.user_metadata?.display_name||user.email?.split('@')[0]||'PUNIX Applicant',riot_id:staff?null:$('riot-id').value.trim()||null,age:staff?null:($('age').value?Number($('age').value):null),gender:staff?null:($('gender').value||null),game_role:staff?null:$('game-role').value.trim()||null,current_rank:staff?null:$('current-rank').value.trim()||null,peak_rank:staff?null:$('peak-rank').value.trim()||null,experience:$('experience').value.trim()||null,availability:$('availability').value.trim()||null,staff_position:staff?$('staff-position').value:null,portfolio_url:staff?$('portfolio').value.trim()||null:null,application_details:details,motivation,status:'pending'};
  const {error}=await db.from('recruitment_applications').insert(payload);
  if(error){say('Application could not be submitted: '+error.message,true);}else{say('Application submitted. The PUNIX recruitment team will review it.');form.reset();updateDivision();await loadApplications();}
  btn.disabled=false;btn.textContent='SUBMIT APPLICATION ↗';
 });
 const toggle=document.querySelector('.menu-toggle'),nav=document.querySelector('.main-nav');if(toggle&&nav)toggle.addEventListener('click',()=>{const open=nav.classList.toggle('open');toggle.setAttribute('aria-expanded',String(open));});
})();