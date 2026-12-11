const sustainability=document.querySelector('.sustainability-overview');
if(sustainability){
  const images=[...sustainability.querySelectorAll('[data-sustainability-image]')];
  const panels=[...sustainability.querySelectorAll('.sustainability-item')];
  const scene=sustainability.querySelector('.sustainability-scene');
  let current=-1,frame=0;
  const update=()=>{
    frame=0;
    const target=innerHeight*.55;
    let closest=0,distance=Infinity;
    if(getComputedStyle(scene).position==='sticky'){
      const range=Math.max(1,sustainability.offsetHeight-scene.offsetHeight);
      const progress=Math.max(0,Math.min(1,(parseFloat(getComputedStyle(scene).top)-sustainability.getBoundingClientRect().top)/range));
      closest=Math.min(panels.length-1,Math.floor(progress*panels.length));
    }else{
      panels.forEach((panel,index)=>{
        const rect=panel.getBoundingClientRect();
        const delta=Math.abs(rect.top+rect.height/2-target);
        if(delta<distance){distance=delta;closest=index;}
      });
    }
    if(closest===current)return;
    current=closest;
    images.forEach((image,index)=>image.classList.toggle('is-active',index===current));
    panels.forEach((panel,index)=>panel.classList.toggle('is-active',index===current));
  };
  const requestUpdate=()=>{if(!frame)frame=requestAnimationFrame(update);};
  addEventListener('scroll',requestUpdate,{passive:true});
  addEventListener('resize',requestUpdate);
  update();
}
const header=document.querySelector('[data-header]');
const whyRail=document.querySelector('.why-cards');
if(whyRail){
  const previous=document.querySelector('[data-why-prev]');
  const next=document.querySelector('[data-why-next]');
  const updateWhyControls=()=>{
    const position=Math.abs(whyRail.scrollLeft);
    const progress=document.querySelector('.why-progress');
    progress.value=(position+whyRail.clientWidth)/whyRail.scrollWidth;
    previous.disabled=position<2;
    next.disabled=position>=whyRail.scrollWidth-whyRail.clientWidth-2;
  };
  const moveWhy=direction=>{
    const card=whyRail.querySelector('.reason');
    const gap=parseFloat(getComputedStyle(whyRail).gap)||0;
    const rtl=getComputedStyle(whyRail).direction==='rtl';
    whyRail.scrollBy({left:direction*(rtl?-1:1)*(card.getBoundingClientRect().width+gap),behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
  };
  previous.addEventListener('click',()=>moveWhy(-1));
  next.addEventListener('click',()=>moveWhy(1));
  whyRail.addEventListener('scroll',updateWhyControls,{passive:true});
  window.addEventListener('resize',updateWhyControls);
  updateWhyControls();

  const gallery=whyRail.closest('.why-gallery');
  const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
  let whyTimer;
  let whyVisible=false;
  const stopWhyAuto=()=>{clearInterval(whyTimer);whyTimer=undefined;};
  const startWhyAuto=()=>{
    stopWhyAuto();
    if(!whyVisible||document.hidden||reducedMotion.matches||gallery.matches(':hover')||gallery.contains(document.activeElement))return;
    whyTimer=setInterval(()=>{
      const end=whyRail.scrollWidth-whyRail.clientWidth;
      if(end<2)return;
      if(Math.abs(whyRail.scrollLeft)>=end-2){
        whyRail.scrollTo({left:0,behavior:'smooth'});
      }else{
        moveWhy(1);
      }
    },2000);
  };
  gallery.addEventListener('pointerenter',stopWhyAuto);
  gallery.addEventListener('pointerleave',startWhyAuto);
  gallery.addEventListener('focusin',stopWhyAuto);
  gallery.addEventListener('focusout',event=>{
    if(!gallery.contains(event.relatedTarget))startWhyAuto();
  });
  document.addEventListener('visibilitychange',startWhyAuto);
  reducedMotion.addEventListener('change',startWhyAuto);
  new IntersectionObserver(entries=>{
    whyVisible=entries[0].isIntersecting;
    startWhyAuto();
  },{threshold:.2}).observe(whyRail);
}
const landscapeOptions=[...document.querySelectorAll('[data-landscape-option]')];
const landscapePhotos=[...document.querySelectorAll('[data-landscape-photo]')];
const selectLandscape=index=>{
  landscapeOptions.forEach((button,i)=>{
    button.setAttribute('aria-pressed',String(i===index));
    button.closest('.landscape-option').classList.toggle('is-active',i===index);
  });
  landscapePhotos.forEach((photo,i)=>{
    photo.classList.toggle('is-active',i===index);
    photo.setAttribute('aria-hidden',String(i!==index));
  });
};
landscapeOptions.forEach((button,index)=>{
  button.closest('.landscape-option').addEventListener('pointerenter',event=>{
    if(event.pointerType!=='touch')selectLandscape(index);
  });
  button.closest('.landscape-option').addEventListener('focusin',()=>selectLandscape(index));
  button.addEventListener('click',()=>selectLandscape(index));
});
const menuButton=document.querySelector('[data-menu]');
const nav=document.querySelector('[data-nav]');
const languageButton=document.querySelector('[data-language]');

const updateHeader=()=>header.classList.toggle('scrolled',window.scrollY>40);
updateHeader();
window.addEventListener('scroll',updateHeader,{passive:true});

menuButton.addEventListener('click',()=>{
  const isOpen=nav.classList.toggle('open');
  menuButton.setAttribute('aria-expanded',String(isOpen));
  menuButton.setAttribute('aria-label',isOpen?'Close menu':'Open menu');
});

nav.addEventListener('click',event=>{
  if(event.target.matches('a')){
    nav.classList.remove('open');
    menuButton.setAttribute('aria-expanded','false');
  }
});

languageButton?.addEventListener('click',()=>{
  const html=document.documentElement;
  const arabic=html.lang!=='ar';
  html.lang=arabic?'ar':'en';
  html.dir=arabic?'rtl':'ltr';
  document.body.dir=html.dir;
  document.querySelectorAll('[data-en][data-ar]').forEach(el=>{el.textContent=el.dataset[arabic?'ar':'en'];});
  languageButton.textContent=arabic?'English':'العربية';
  languageButton.setAttribute('aria-label',arabic?'Switch to English':'Switch to Arabic');
});

const pageMotion=matchMedia('(prefers-reduced-motion: reduce)');
document.querySelectorAll('.project-showcase-head,.project-viewport,.why-gallery,.capability-layout,.landscape-editorial-head,.landscape-editorial-body,.process-heading,.footer-grid,.footer-bottom').forEach(el=>{
  if(!el.closest('.reveal'))el.classList.add('reveal');
});
const revealObserver=new IntersectionObserver(entries=>{
  entries.forEach(entry=>{
    if(entry.isIntersecting){
      entry.target.classList.add('visible');
      revealObserver.unobserve(entry.target);
    }
  });
},{threshold:.06,rootMargin:'0px 0px 24px'});
document.querySelectorAll('.reveal').forEach(el=>{
  const siblings=[...el.parentElement.children].filter(child=>child.classList.contains('reveal'));
  el.style.transitionDelay=`${Math.min(siblings.indexOf(el),3)*70}ms`;
  if(pageMotion.matches){el.classList.add('visible');return;}
  revealObserver.observe(el);
});
pageMotion.addEventListener('change',()=>{
  if(pageMotion.matches){
    document.querySelectorAll('.reveal').forEach(el=>el.classList.add('visible'));
    revealObserver.disconnect();
  }
});

const stats=document.querySelector('.stats');
const countObserver=new IntersectionObserver(entries=>{
  if(!entries[0].isIntersecting)return;
  document.querySelectorAll('[data-count]').forEach(el=>{
    const target=Number(el.dataset.count);
    const suffix=el.dataset.suffix||'';
    if(pageMotion.matches){el.textContent=target.toLocaleString()+suffix;return;}
    const duration=1100;
    const started=performance.now();
    const tick=now=>{
      const progress=Math.min((now-started)/duration,1);
      const eased=1-Math.pow(1-progress,3);
      el.textContent=Math.round(target*eased).toLocaleString()+suffix;
      if(progress<1)requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
  countObserver.disconnect();
},{threshold:.35});
countObserver.observe(stats);

const processSection=document.querySelector('[data-process]');
if(processSection){
  const slides=[...processSection.querySelectorAll('[data-process-slide]')];
  const steps=[...processSection.querySelectorAll('[data-process-step]')];
  const progress=processSection.querySelector('[data-process-progress]');
  let current=0;

  function showStage(index){
    current=index;
    slides.forEach((slide,i)=>slide.classList.toggle('active',i===index));
    steps.forEach((step,i)=>{
      const active=i===index;
      step.classList.toggle('active',active);
      step.setAttribute('aria-pressed',String(active));
    });
    progress.style.width=`${((index+1)/slides.length)*100}%`;
  }

  steps.forEach((step,index)=>step.addEventListener('click',()=>showStage(index)));
  let processTicking=false;
  const updateProcessFromScroll=()=>{
    if(getComputedStyle(processSection.querySelector('.process-visual')).position!=='sticky'){
      processTicking=false;
      return;
    }
    const rect=processSection.getBoundingClientRect();
    const scrollable=Math.max(processSection.offsetHeight-window.innerHeight,1);
    const travelled=Math.max(0,Math.min(scrollable,-rect.top));
    const index=Math.min(slides.length-1,Math.floor((travelled/scrollable)*slides.length));
    if(index!==current)showStage(index);
    processTicking=false;
  };
  window.addEventListener('scroll',()=>{
    if(!processTicking){
      processTicking=true;
      requestAnimationFrame(updateProcessFromScroll);
    }
  },{passive:true});
  showStage(0);
  updateProcessFromScroll();
}

document.querySelectorAll('[data-parallax-section]').forEach(section=>{
  const media=section.querySelector('[data-parallax-media]');
  if(!media)return;
  let frame=0,current=0,target=0,lastTime=0;
  const paint=()=>media.style.setProperty('--parallax-y',`${current.toFixed(2)}px`);
  const animate=now=>{
    const elapsed=lastTime?Math.min(now-lastTime,64):16;
    lastTime=now;
    current+=(target-current)*(1-Math.exp(-elapsed/110));
    if(Math.abs(target-current)<.1){current=target;frame=0;lastTime=0;paint();return;}
    paint();
    frame=requestAnimationFrame(animate);
  };
  const update=()=>{
    if(pageMotion.matches){
      cancelAnimationFrame(frame);frame=0;lastTime=0;current=target=0;paint();return;
    }
    const rect=section.getBoundingClientRect();
    const progress=Math.max(0,Math.min(1,(innerHeight-rect.top)/(innerHeight+rect.height)));
    target=(progress-.5)*(innerWidth>720?120:56);
    if(!frame&&!document.hidden)frame=requestAnimationFrame(animate);
  };
  window.addEventListener('scroll',update,{passive:true});
  window.addEventListener('resize',update);
  pageMotion.addEventListener('change',update);
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){cancelAnimationFrame(frame);frame=0;lastTime=0;}
    else update();
  });
  update();
});

const capabilityPanels=[...document.querySelectorAll('.capability')];
if(capabilityPanels.length){
  const reduceMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
  let capabilityTicking=false;

  const updateCapabilityCovers=()=>{
    const enabled=window.innerWidth>720&&!reduceMotion.matches;
    const headerOffset=70;

    capabilityPanels.forEach((panel,index)=>{
      if(!enabled||index===capabilityPanels.length-1){
        panel.style.setProperty('--cover-progress','0');
        return;
      }
      const nextTop=capabilityPanels[index+1].getBoundingClientRect().top;
      const distance=Math.max(1,panel.getBoundingClientRect().height);
      const progress=Math.max(0,Math.min(1,(headerOffset+distance-nextTop)/distance));
      panel.style.setProperty('--cover-progress',progress.toFixed(3));
    });
    capabilityTicking=false;
  };

  const requestCapabilityCovers=()=>{
    if(!capabilityTicking){
      capabilityTicking=true;
      requestAnimationFrame(updateCapabilityCovers);
    }
  };

  updateCapabilityCovers();
  window.addEventListener('scroll',requestCapabilityCovers,{passive:true});
  window.addEventListener('resize',requestCapabilityCovers);
  reduceMotion.addEventListener('change',requestCapabilityCovers);
}

const projectCarousel=document.querySelector('[data-project-carousel]');
if(projectCarousel){
  const viewport=projectCarousel.querySelector('[data-project-viewport]');
  const track=projectCarousel.querySelector('[data-project-track]');
  const cards=[...projectCarousel.querySelectorAll('[data-project-card]')];
  const dots=[...projectCarousel.querySelectorAll('[data-project-dot]')];
  const reduceMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
  const interval=2000;
  let current=Math.min(1,cards.length-1);
  let timer;
  let visible=false;
  let wrapping=false;

  const cloneCount=Math.min(3,cards.length);
  const createClone=card=>{
    const clone=card.cloneNode(true);
    clone.removeAttribute('data-project-card');
    clone.classList.add('project-clone');
    clone.tabIndex=-1;
    clone.setAttribute('aria-hidden','true');
    return clone;
  };
  const leadingClones=cards.slice(-cloneCount).map(createClone);
  const trailingClones=cards.slice(0,cloneCount).map(createClone);
  leadingClones.forEach(clone=>track.insertBefore(clone,cards[0]));
  trailingClones.forEach(clone=>track.append(clone));
  const displayCards=[...leadingClones,...cards,...trailingClones];
  let physicalIndex=current+cloneCount;

  const positionTrack=(animate=true)=>{
    const card=displayCards[physicalIndex];
    if(!card)return;
    track.classList.toggle('is-jumping',!animate);
    const target=viewport.clientWidth/2-card.offsetLeft-card.offsetWidth/2;
    track.style.transform=`translate3d(${target}px,0,0)`;
    if(!animate)requestAnimationFrame(()=>track.classList.remove('is-jumping'));
  };

  const updateStates=(focus=false)=>{
    displayCards.forEach(card=>{
      card.classList.remove('is-active');
      card.tabIndex=-1;
    });
    const visibleCard=displayCards[physicalIndex];
    visibleCard.classList.add('is-active');
    if(!visibleCard.classList.contains('project-clone'))visibleCard.tabIndex=0;
    cards.forEach((card,cardIndex)=>card.setAttribute('aria-current',cardIndex===current?'true':'false'));
    dots.forEach((dot,dotIndex)=>{
      const active=dotIndex===current;
      dot.classList.toggle('active',active);
      dot.setAttribute('aria-selected',String(active));
    });
    if(focus&&!visibleCard.classList.contains('project-clone'))visibleCard.focus({preventScroll:true});
  };

  const showProject=(index,{focus=false,animate=true}={})=>{
    current=(index+cards.length)%cards.length;
    physicalIndex=current+cloneCount;
    wrapping=false;
    updateStates(focus);
    positionTrack(animate);
  };

  const advanceProject=()=>{
    if(wrapping)return;
    if(current===cards.length-1){
      current=0;
      physicalIndex+=1;
      wrapping=true;
    }else{
      current+=1;
      physicalIndex+=1;
    }
    updateStates();
    positionTrack(true);
  };

  track.addEventListener('transitionend',event=>{
    if(event.propertyName!=='transform'||!wrapping)return;
    physicalIndex=cloneCount;
    wrapping=false;
    updateStates();
    positionTrack(false);
  });

  const stopAuto=()=>clearInterval(timer);
  const startAuto=()=>{
    stopAuto();
    if(!visible||reduceMotion.matches||cards.length<2)return;
    timer=setInterval(advanceProject,interval);
  };

  dots.forEach((dot,index)=>dot.addEventListener('click',()=>{
    showProject(index,{focus:true});
    startAuto();
  }));
  cards.forEach((card,index)=>card.addEventListener('click',()=>{
    if(index!==current){
      showProject(index,{focus:true});
    }
  }));

  window.addEventListener('resize',()=>positionTrack(false));
  reduceMotion.addEventListener('change',startAuto);

  const carouselObserver=new IntersectionObserver(entries=>{
    visible=entries[0].isIntersecting;
    if(visible)startAuto();
    else stopAuto();
  },{threshold:.3});
  carouselObserver.observe(projectCarousel);
  requestAnimationFrame(()=>showProject(current,{animate:false}));
}
