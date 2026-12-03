const ninja = document.querySelector('ninja-keys');
ninja.data = [
  {
    id: "nav-about",
    title: "about",
    section: "Navigation",
    handler: () => {
      window.location.href = "/";
    },
  },
  
  
    
  
    
  
    
  
    
  
    
  
    
  
    
  
    
  
    
  
    
      {
        id: "nav-/blog/",
        title: "blog",
        description: "",
        section: "Navigation",
        handler: () => {
          window.location.href = "/blog/";
        },
      },
    
  
    
      {
        id: "nav-/publications/",
        title: "publications",
        description: "Here's a record of my published papers. Hoping for more to come!",
        section: "Navigation",
        handler: () => {
          window.location.href = "/publications/";
        },
      },
    
  
    
  
    
      {
        id: "nav-/cv/",
        title: "CV",
        description: "",
        section: "Navigation",
        handler: () => {
          window.location.href = "/cv/";
        },
      },
    
  
  
    
  
  
    
      
        
        {
          id: "news/news/announcement_1/",
          title: "Joined Dolphin AI as a research algorithm intern working on AI for Medical...",
          description: "",
          section: "News",
          handler: () => {
            
              window.location.href = "/news/";
            
          },
        },
      
        
        {
          id: "news/news/announcement_2/",
          title: "Received an offer for an MSc in Information Engineering at CUHK (starting Sep...",
          description: "",
          section: "News",
          handler: () => {
            
              window.location.href = "/news/";
            
          },
        },
      
        
        {
          id: "news/news/announcement_3/",
          title: "Joined IQuest Research as a LLM algorithm intern (Medical Track).",
          description: "",
          section: "News",
          handler: () => {
            
              window.location.href = "/news/";
            
          },
        },
      
        
        {
          id: "news/news/announcement_4/",
          title: "Our paper ‘From Baselines to Transport Geodesics’ has been accepted by NeurIPS 2026!...",
          description: "",
          section: "News",
          handler: () => {
            
              window.location.href = "/news/";
            
          },
        },
      
    
  
    
  
    
      
    
  
  
    {
      id: "light-theme",
      title: "Change theme to light",
      section: "Theme",
      handler: () => setThemeSetting("light"),
    },
    {
      id: "dark-theme",
      title: "Change theme to dark",
      section: "Theme",
      handler: () => setThemeSetting("dark"),
    },
    {
      id: "system-theme",
      title: "Use system default theme",
      section: "Theme",
      handler: () => setThemeSetting("system"),
    },
  
];
