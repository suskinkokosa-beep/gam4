export type Language = 'ru' | 'en';

export const translations = {
  ru: {
    nav: {
      features: "ОСОБЕННОСТИ",
      world: "МИР",
      roadmap: "ПЛАНЫ",
      community: "СООБЩЕСТВО",
      waitlist: "В ЛИСТ ОЖИДАНИЯ",
      play: "ИГРАТЬ",
      login: "ВОЙТИ"
    },
    hero: {
      title_prefix: "ВЫЖИВАЙ. СТРОЙ.",
      title_suffix: "ПОБЕЖДАЙ.",
      subtitle: "От одинокого выжившего до правителя империи. Хардкорная реалистичная MMO, где каждое решение имеет значение.",
      play_alpha: "ИГРАТЬ В АЛЬФУ",
      view_trailer: "СМОТРЕТЬ ТРЕЙЛЕР"
    },
    features: {
      heading: "КУЙ СВОЮ СУДЬБУ",
      survival: {
        title: "ИСТИННОЕ ВЫЖИВАНИЕ",
        desc: "Следите за голодом, жаждой, температурой и рассудком. Каждый биом бросает вызов. Болезни и раны требуют лечения."
      },
      building: {
        title: "МОДУЛЬНОЕ СТРОИТЕЛЬСТВО",
        desc: "Строительство в стиле Rust с физикой. Стройте хижины или огромные каменные крепости. Обустраивайте их мебелью и станками."
      },
      cities: {
        title: "ЖИВЫЕ ГОРОДА",
        desc: "Основывайте поселения, растущие в города. Управляйте населением, экономикой и законами. Ведите войны или дипломатию."
      }
    },
    rpg: {
      heading: "ГЛУБОКАЯ RPG СИСТЕМА",
      subheading: "Ваш персонаж — это больше, чем просто экипировка. Тренируйте тело и разум через действия.",
      stats: {
        str: "Сила",
        str_desc: "Вес и Ближний бой",
        end: "Выносливость",
        end_desc: "Стамина и Здоровье",
        int: "Интеллект",
        int_desc: "Крафт и Обучение",
        sur: "Выживание",
        sur_desc: "Охота и Собирательство",
        crf: "Ремесло",
        crf_desc: "Кузнечное дело",
        cmb: "Бой",
        cmb_desc: "Владение оружием"
      },
      ui: {
        title: "СТАТУС ПЕРСОНАЖА",
        level: "УРОВЕНЬ 12",
        health: "Здоровье",
        stamina: "Выносливость",
        thirst: "Жажда",
        hunger: "Голод",
        temperature: "Температура",
        sanity: "Рассудок",
        blood: "Кровь",
        weight: "Вес",
        overencumbered: "ПЕРЕГРУЗ"
      }
    },
    world: {
      heading: "ПРОЦЕДУРНЫЙ МИР",
      desc: "Исследуйте бесконечные ландшафты с реалистичной геологией. От густой тайги до палящих пустынь. Каждый сервер — уникальный мир.",
      biomes: {
        forest: "Лес",
        desert: "Пустыня",
        mountains: "Горы",
        tundra: "Тундра"
      }
    },
    roadmap: {
      heading: "ПЛАН РАЗРАБОТКИ",
      p1: { title: "ФАЗА 1: ВЫЖИВАНИЕ", status: "ГОТОВО", desc: "Базовые механики, инвентарь, сбор ресурсов, примитивное строительство." },
      p2: { title: "ФАЗА 2: ПОСЕЛЕНИЯ", status: "В РАБОТЕ", desc: "Продвинутое строительство, NPC, сельское хозяйство, экономика." },
      p3: { title: "ФАЗА 3: ВОЙНА", status: "В ПЛАНАХ", desc: "Осадные орудия, верховой бой, войны фракций, контроль территорий." },
      p4: { title: "ФАЗА 4: ЭКСПАНСИЯ", status: "В ПЛАНАХ", desc: "Морские путешествия, новые биомы, магия, огромные сервера." }
    },
    auth: {
      login_title: "Вход в Эпоху Поселений",
      google_login: "Войти через Google",
      setup_title: "Создание Персонажа",
      nickname_label: "Имя Персонажа",
      nickname_placeholder: "Введите имя...",
      start_adventure: "Начать Приключение"
    }
  },
  en: {
    nav: {
      features: "FEATURES",
      world: "WORLD",
      roadmap: "ROADMAP",
      community: "COMMUNITY",
      waitlist: "JOIN WAITLIST",
      play: "PLAY NOW",
      login: "LOGIN"
    },
    hero: {
      title_prefix: "SURVIVE. BUILD.",
      title_suffix: "CONQUER.",
      subtitle: "From a lone survivor to the ruler of an empire. A hardcore realistic MMO where every decision matters.",
      play_alpha: "PLAY ALPHA",
      view_trailer: "VIEW TRAILER"
    },
    features: {
      heading: "FORGE YOUR DESTINY",
      survival: {
        title: "TRUE SURVIVAL",
        desc: "Manage Hunger, Thirst, Temperature, and Sanity. Every biome presents unique challenges. Disease and injuries require real medical attention."
      },
      building: {
        title: "MODULAR BUILDING",
        desc: "Rust-inspired construction with structural integrity. Build humble cabins or massive stone fortresses. Decorate with furniture and crafting stations."
      },
      cities: {
        title: "LIVING CITIES",
        desc: "Found settlements that grow into cities. Manage population, economy, and laws. Engage in diplomacy or wage total war against rival factions."
      }
    },
    rpg: {
      heading: "DEEP RPG MECHANICS",
      subheading: "Your character is defined by more than just gear. Train your body and mind through action.",
      stats: {
        str: "Strength",
        str_desc: "Carry weight & Melee",
        end: "Endurance",
        end_desc: "Stamina & Health",
        int: "Intelligence",
        int_desc: "Crafting & Learning",
        sur: "Survival",
        sur_desc: "Hunting & Gathering",
        crf: "Crafting",
        crf_desc: "Smithing & Building",
        cmb: "Combat",
        cmb_desc: "Weapon Mastery"
      },
      ui: {
        title: "CHARACTER STATUS",
        level: "LEVEL 12 SURVIVOR",
        health: "Health",
        stamina: "Stamina",
        thirst: "Thirst",
        hunger: "Hunger",
        temperature: "Temperature",
        sanity: "Sanity",
        blood: "Blood",
        weight: "Weight",
        overencumbered: "OVERENCUMBERED"
      }
    },
    world: {
      heading: "A PROCEDURAL WORLD",
      desc: "Explore infinite landscapes generated with realistic geology. From dense taiga forests to scorching deserts. Every server is a unique world waiting to be tamed.",
      biomes: {
        forest: "Forest",
        desert: "Desert",
        mountains: "Mountains",
        tundra: "Tundra"
      }
    },
    roadmap: {
      heading: "DEVELOPMENT ROADMAP",
      p1: { title: "PHASE 1: SURVIVAL", status: "COMPLETE", desc: "Basic survival mechanics, inventory, gathering, primitive building." },
      p2: { title: "PHASE 2: SETTLEMENTS", status: "IN PROGRESS", desc: "Advanced building, NPC management, agriculture, basic economy." },
      p3: { title: "PHASE 3: WARFARE", status: "PLANNED", desc: "Siege weapons, mounted combat, faction wars, territory control." },
      p4: { title: "PHASE 4: EXPANSION", status: "PLANNED", desc: "Naval travel, new biomes, magic systems, massive multiplayer servers." }
    },
    auth: {
      login_title: "Login to Settlement Age",
      google_login: "Sign in with Google",
      setup_title: "Character Setup",
      nickname_label: "Character Nickname",
      nickname_placeholder: "Enter nickname...",
      start_adventure: "Start Adventure"
    }
  }
};
