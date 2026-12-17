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
        id: "post-/blog/2026/about-this-blog/",
        title: "About This Blog",
        description: "For now, I’ll be posting my study notes on statistics, probabilistic machine learning, and AI foundation models.",
        section: "Posts",
        handler: () => {
          
            window.location.href = "/blog/2026/about-this-blog/";
          
        },
      },
    
      {
        id: "post-/blog/2026/about-this-blog-zh/",
        title: "关于这个博客",
        description: "接下来一段时间，这里主要更新统计学、概率机器学习和 AI 基础模型相关的学习随笔。",
        section: "Posts",
        handler: () => {
          
            window.location.href = "/blog/2026/about-this-blog-zh/";
          
        },
      },
    
  
  
    
      
        
        {
          id: "news/news/announcement_1/",
          title: "💼 Joined Dolphin AI as a research algorithm intern working on AI for...",
          description: "",
          section: "News",
          handler: () => {
            
              window.location.href = "/news/";
            
          },
        },
      
        
        {
          id: "news/news/announcement_2/",
          title: "🎓 Received an offer for an MSc in Information Engineering at CUHK (starting...",
          description: "",
          section: "News",
          handler: () => {
            
              window.location.href = "/news/";
            
          },
        },
      
        
        {
          id: "news/news/announcement_3/",
          title: "💼 Joined IQuest Research as a LLM algorithm intern (Medical Track).",
          description: "",
          section: "News",
          handler: () => {
            
              window.location.href = "/news/";
            
          },
        },
      
        
        {
          id: "news/news/announcement_6/",
          title: "🎓 Earned my Bachelor of Engineering degree from Shanghai Jiao Tong University (SJTU)....",
          description: "",
          section: "News",
          handler: () => {
            
              window.location.href = "/news/";
            
          },
        },
      
        
        {
          id: "news/news/announcement_4/",
          title: "🎉 Our paper ‘From Baselines to Transport Geodesics’ has been accepted by NeurIPS...",
          description: "",
          section: "News",
          handler: () => {
            
              window.location.href = "/news/";
            
          },
        },
      
        
        {
          id: "news/news/announcement_5/",
          title: "🎉 Our paper ‘ContourMPQ’ has been accepted by AAAI 2027! The camera-ready version...",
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
