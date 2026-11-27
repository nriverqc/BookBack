import type { CurrencyCode } from "@/lib/finance";

export type LocaleCode = "en-US" | "zh-CN" | "ja-JP" | "en-GB" | "pt-BR" | "es-CO";

export interface MarketConfig {
  locale: LocaleCode;
  countryCode: string;
  currency: CurrencyCode;
  label: string;
  shortLabel: string;
  flag: string;
}

export const GLOBAL_MARKETS: MarketConfig[] = [
  { locale: "en-US", countryCode: "US", currency: "USD", label: "United States (USD)", shortLabel: "EN • USD", flag: "US" },
  { locale: "zh-CN", countryCode: "CN", currency: "CNY", label: "中国 • 中文 (CNY)", shortLabel: "ZH • CNY", flag: "CN" },
  { locale: "ja-JP", countryCode: "JP", currency: "JPY", label: "日本 • 日本語 (JPY)", shortLabel: "JA • JPY", flag: "JP" },
  { locale: "en-GB", countryCode: "GB", currency: "GBP", label: "United Kingdom (GBP)", shortLabel: "EN-GB • GBP", flag: "GB" },
  { locale: "pt-BR", countryCode: "BR", currency: "BRL", label: "Brasil • Português (BRL)", shortLabel: "PT-BR • BRL", flag: "BR" },
  { locale: "es-CO", countryCode: "CO", currency: "COP", label: "Colombia / LATAM (COP)", shortLabel: "ES • COP", flag: "CO" },
];

export interface Dictionary {
  nav: {
    hotels: string;
    wallet: string;
    giftcards: string;
    howItWorks: string;
    signIn: string;
    profile: string;
    availableShort: string;
  };
  hero: {
    badge: string;
    title: string;
    subtitle: string;
    destinationLabel: string;
    destinationPlaceholder: string;
    checkInLabel: string;
    checkOutLabel: string;
    adultsLabel: string;
    childrenLabel: string;
    roomsLabel: string;
    searchBtn: string;
    largeGroupTitle: string;
    largeGroupBody: string;
    applySuggestedRooms: string;
    dateError: string;
  };
  showcase: {
    title: string;
    subtitle: string;
    allMarkets: string;
    perNight: string;
    totalStay: string;
    estRewardPrefix: string;
    estRewardSuffix: string;
    livePartner: string;
    directoryCompare: string;
    bookNow: string;
    showMoreOtas: string;
    showLessOtas: string;
    saveVsHighest: string;
    noResults: string;
    clearFilters: string;
    starsLabel: string;
  };
  bridge: {
    title: string;
    subtitle: string;
    trackingCode: string;
    redirectingNow: string;
    cancel: string;
  };
  stepsGuide: {
    title: string;
    step1Title: string;
    step1Desc: string;
    step2Title: string;
    step2Desc: string;
    step3Title: string;
    step3Desc: string;
  };
  wallet: {
    title: string;
    subtitle: string;
    availableTitle: string;
    availableNote: string;
    pendingTitle: string;
    pendingShortExplain: string;
    popoverTitle: string;
    popoverStep1: string;
    popoverStep2: string;
    popoverStep3: string;
    redeemCta: string;
    ledgerTitle: string;
    ledgerEmpty: string;
    simulatorTitle: string;
    simulatorDesc: string;
    simulatePendingBtn: string;
    simulateConfirmBtn: string;
    syncTravelpayoutsBtn: string;
    loginRequired: string;
  };
  giftcards: {
    title: string;
    subtitle: string;
    bannerReady: string;
    bannerMissing: string;
    minRedeemNote: string;
    categories: {
      hotels_travel: string;
      mobility: string;
      shopping: string;
      entertainment: string;
      prepaid: string;
    };
    redeemBtn: string;
    lockedBtn: string;
    confirmTitle: string;
    confirmBody: string;
    cancelBtn: string;
    confirmActionBtn: string;
    copyCode: string;
    copied: string;
    myOrdersTitle: string;
    instructionsLabel: string;
  };
  profile: {
    modalTitle: string;
    googleBtn: string;
    googleHint: string;
    orEmail: string;
    fullNameLabel: string;
    emailLabel: string;
    countryLabel: string;
    marketingLabel: string;
    termsLabel: string;
    termsRequired: string;
    saveContinueBtn: string;
    verifiedBadge: string;
    quickWallet: string;
    quickGiftcards: string;
    signOut: string;
    legalStatus: string;
  };
  socialProof: {
    redeemedText: string;
  };
  footer: {
    disclaimer: string;
    creditsNotice: string;
    termsLink: string;
    privacyLink: string;
    affiliateLink: string;
  };
}

export const DICTIONARIES: Record<LocaleCode, Dictionary> = {
  "en-US": {
    nav: {
      hotels: "Hotels",
      wallet: "My Wallet",
      giftcards: "Gift Cards",
      howItWorks: "How It Works",
      signIn: "Sign In",
      profile: "Profile",
      availableShort: "Available",
    },
    hero: {
      badge: "Multi-OTA Comparator • Travel Credits Back",
      title: "Compare Hotels Globally. Earn Real Gift Cards.",
      subtitle:
        "We share 35% of our real affiliate commission as non-withdrawable Travel Credits redeemable for Airbnb, Hotels.com, Klook, and global Gift Cards.",
      destinationLabel: "Destination or Hotel",
      destinationPlaceholder: "New York, Tokyo, Cartagena, London...",
      checkInLabel: "Check-in",
      checkOutLabel: "Check-out",
      adultsLabel: "Adults",
      childrenLabel: "Children",
      roomsLabel: "Rooms",
      searchBtn: "Search Hotels",
      largeGroupTitle: "Large Group Advisory",
      largeGroupBody:
        "Groups over 10 guests require multiple rooms. Suggested setup: {rooms} rooms for {guests} guests. Final room capacity, bed distribution, and group rates are confirmed directly on the partner booking site.",
      applySuggestedRooms: "Apply {rooms} rooms",
      dateError: "Check-out date must be after check-in date and in the future.",
    },
    showcase: {
      title: "Live Multi-OTA Showcase",
      subtitle: "Compare rates across global OTAs and preview your estimated Travel Credit reward in USD.",
      allMarkets: "All Destinations",
      perNight: "/ night",
      totalStay: "Est. total",
      estRewardPrefix: "+ Earn",
      estRewardSuffix: "est. in Gift Card",
      livePartner: "Live Tracked Partner",
      directoryCompare: "OTA Reference",
      bookNow: "Go to Book",
      showMoreOtas: "View more OTAs",
      showLessOtas: "Hide extra OTAs",
      saveVsHighest: "Save {amount} vs highest OTA",
      noResults: "No hotels matched this filter. Try clearing destination or viewing all global destinations.",
      clearFilters: "Show all hotels",
      starsLabel: "stars",
    },
    bridge: {
      title: "Activating reward tracking...",
      subtitle: "Linking your BookBack traveler ID (sub_id) with {ota} so your 35% commission share is tracked safely.",
      trackingCode: "Tracking Reference",
      redirectingNow: "Opening partner site now",
      cancel: "Cancel",
    },
    stepsGuide: {
      title: "How BookBack Works in 3 Steps",
      step1Title: "1. Compare Multi-OTA Rates",
      step1Desc: "Explore curated hotels with transparent estimated Gift Card rewards before you click.",
      step2Title: "2. Book on Official OTA",
      step2Desc: "Complete your payment securely on Klook or our partner OTAs with sub_id tracking active.",
      step3Title: "3. Redeem Gift Cards",
      step3Desc: "Once check-in & check-out are verified, unlock Gift Cards from $10 USD via Bitrefill.",
    },
    wallet: {
      title: "Travel Credits Wallet (USD Ledger)",
      subtitle: "All accounting is strictly maintained in USD. Non-withdrawable Travel Credits redeemable exclusively for Gift Cards.",
      availableTitle: "Available Balance",
      availableNote: "Ready for instant Gift Card redemption (min. $10.00 USD).",
      pendingTitle: "Pending Balance",
      pendingShortExplain: "Released after completing check-in, check-out, and partner validation.",
      popoverTitle: "3-Step Reward Release Process",
      popoverStep1: "1. Reservation Detected: 35% of real commission enters Pending Balance.",
      popoverStep2: "2. Stay Completed: Traveler completes check-in and check-out with zero cancellation.",
      popoverStep3: "3. Partner Settled: Travelpayouts confirms payout and moves credits to Available.",
      redeemCta: "Redeem Gift Card",
      ledgerTitle: "Immutable Ledger History",
      ledgerEmpty: "No wallet movements yet. Click a hotel offer or run the 65/35 reconciliation test below.",
      simulatorTitle: "65/35 Financial Engine & Reconciliation Test",
      simulatorDesc: "Test real PostgreSQL 3FN ledger entries (35% User • 20% Cloud Fund • 45% Founder Net) or sync live Travelpayouts actions.",
      simulatePendingBtn: "Simulate Tracked Booking ($600 / $39 Profit)",
      simulateConfirmBtn: "Verify Check-out & Release Pending",
      syncTravelpayoutsBtn: "Sync Travelpayouts API",
      loginRequired: "Sign in in Profile to link clicks, wallet ledger, and Gift Cards.",
    },
    giftcards: {
      title: "Gift Card Rewards Store (Bitrefill v2)",
      subtitle: "Hotels & Travel prioritized first, followed by Mobility, Shopping, Entertainment, and Prepaid cards.",
      bannerReady: "You unlocked Gift Card redemptions! Available: {balance}",
      bannerMissing: "You need {missing} more to reach the $10.00 USD minimum redemption.",
      minRedeemNote: "Minimum redemption: $10.00 USD • Non-cash Travel Credits",
      categories: {
        hotels_travel: "Hotels & Travel",
        mobility: "Mobility",
        shopping: "Shopping",
        entertainment: "Entertainment",
        prepaid: "Prepaid Cards",
      },
      redeemBtn: "Redeem Gift Card",
      lockedBtn: "Min. $10.00 USD Required",
      confirmTitle: "Confirm Gift Card Redemption",
      confirmBody: "You are about to redeem {brand} for {amount} USD. Credits are non-refundable once issued.",
      cancelBtn: "Cancel",
      confirmActionBtn: "Confirm & Issue Code",
      copyCode: "Copy Code",
      copied: "Copied!",
      myOrdersTitle: "My Issued Gift Cards",
      instructionsLabel: "How to redeem",
    },
    profile: {
      modalTitle: "Traveler Profile & Access",
      googleBtn: "Continue with Google (Basic OAuth)",
      googleHint: "Uses free basic scopes (openid, email, profile) via Supabase Auth.",
      orEmail: "Or register / sign in with email",
      fullNameLabel: "Full Name",
      emailLabel: "Email Address",
      countryLabel: "Country / Market",
      marketingLabel: "Receive future travel credit reminders & destination deals (optional opt-in)",
      termsLabel: "I accept BookBack Terms & Conditions: Travel Credits are non-withdrawable and redeemable only for Gift Cards.",
      termsRequired: "Please accept the Terms & Conditions to continue.",
      saveContinueBtn: "Save & Activate Traveler Profile",
      verifiedBadge: "Verified Traveler",
      quickWallet: "Go to My Wallet",
      quickGiftcards: "Go to Gift Cards",
      signOut: "Sign Out",
      legalStatus: "Clickwrap recorded",
    },
    socialProof: {
      redeemedText: "{name} redeemed a ${amount} USD {brand} Gift Card",
    },
    footer: {
      disclaimer:
        "Affiliate Comparator Disclosure: BookBack operates strictly as an independent travel price comparator and loyalty rewards platform. All hotel reservations, payments, and lodging policies are executed directly by external OTAs (Klook, Booking.com, Agoda, Trip.com, Expedia). Not a travel agency / no RNT required at MVP comparator stage.",
      creditsNotice:
        "Travel Credits are promotional loyalty units in USD, non-withdrawable to cash or bank accounts, and redeemable solely for digital Gift Cards.",
      termsLink: "Terms & Conditions",
      privacyLink: "Privacy Policy",
      affiliateLink: "Affiliate Disclosure",
    },
  },
  "es-CO": {
    nav: {
      hotels: "Hoteles",
      wallet: "Mi Billetera",
      giftcards: "Gift Cards",
      howItWorks: "Cómo Funciona",
      signIn: "Ingresar",
      profile: "Perfil",
      availableShort: "Disponible",
    },
    hero: {
      badge: "Comparador Multi-OTA • Créditos de Viaje",
      title: "Compara Hoteles Globales. Gana Gift Cards Reales.",
      subtitle:
        "Compartimos el 35% de nuestra comisión real de afiliado como Saldo de Recompensa no retirable, canjeable por Gift Cards de Airbnb, Hotels.com, Klook y más.",
      destinationLabel: "Destino o Hotel",
      destinationPlaceholder: "Cartagena, Bogotá, Nueva York, Tokio...",
      checkInLabel: "Check-in",
      checkOutLabel: "Check-out",
      adultsLabel: "Adultos",
      childrenLabel: "Niños",
      roomsLabel: "Habitaciones",
      searchBtn: "Buscar Hoteles",
      largeGroupTitle: "Aviso Preventivo para Grupos Grandes",
      largeGroupBody:
        "Los grupos de más de 10 huéspedes requieren varias habitaciones. Sugerencia realista: {rooms} habitaciones para {guests} personas. La disponibilidad exacta, distribución de camas y tarifas grupales se confirman directamente en la plataforma de reserva.",
      applySuggestedRooms: "Usar {rooms} habitaciones",
      dateError: "La fecha de check-out debe ser posterior al check-in y futura.",
    },
    showcase: {
      title: "Vitrina Comparadora Multi-OTA",
      subtitle: "Compara tarifas entre OTAs globales y visualiza tu recompensa estimada en Gift Card.",
      allMarkets: "Todos los Destinos",
      perNight: "/ noche",
      totalStay: "Total est.",
      estRewardPrefix: "+ Gana",
      estRewardSuffix: "est. en Gift Card",
      livePartner: "Aliado Rastreado en Vivo",
      directoryCompare: "Referencia OTA",
      bookNow: "Ir a Reservar",
      showMoreOtas: "Ver más OTAs",
      showLessOtas: "Ocultar OTAs",
      saveVsHighest: "Ahorra {amount} vs la OTA más costosa",
      noResults: "No encontramos hoteles para este filtro. Prueba mostrando todos los destinos.",
      clearFilters: "Ver todos los hoteles",
      starsLabel: "estrellas",
    },
    bridge: {
      title: "Activando rastreo de recompensa...",
      subtitle: "Vinculando tu identificador BookBack (sub_id) con {ota} para asegurar tu 35% de recompensa sobre comisión real.",
      trackingCode: "Código de Rastreo",
      redirectingNow: "Abriendo plataforma de reserva",
      cancel: "Cancelar",
    },
    stepsGuide: {
      title: "Cómo Funciona BookBack en 3 Pasos",
      step1Title: "1. Compara Tarifas Multi-OTA",
      step1Desc: "Revisa hoteles y recompensas estimadas en Gift Card sin obligación de buscar primero.",
      step2Title: "2. Reserva en la OTA Oficial",
      step2Desc: "Paga directamente en Klook o la OTA elegida con rastreo sub_id verificado.",
      step3Title: "3. Canjea Gift Cards",
      step3Desc: "Tras completar check-in y check-out, canjea Gift Cards desde $10 USD vía Bitrefill.",
    },
    wallet: {
      title: "Mi Billetera de Créditos de Viaje (USD)",
      subtitle: "Contabilidad interna en USD. Créditos no retirables a dinero líquido; canjeables exclusivamente por Gift Cards.",
      availableTitle: "Saldo Disponible",
      availableNote: "Listo para canje inmediato de Gift Cards (mínimo $10.00 USD).",
      pendingTitle: "Saldo Pendiente",
      pendingShortExplain: "Se libera tras completar el check-in y check-out y validación del proveedor.",
      popoverTitle: "Liberación en 3 Pasos",
      popoverStep1: "1. Reserva Detectada: El 35% de la comisión real entra a Saldo Pendiente.",
      popoverStep2: "2. Estadía Completada: Realizas el check-in y check-out sin cancelación.",
      popoverStep3: "3. Validación OTA: Travelpayouts liquida la comisión y pasa a Disponible.",
      redeemCta: "Canjear Gift Card",
      ledgerTitle: "Historial Inmutable (Ledger 3FN)",
      ledgerEmpty: "Aún no tienes movimientos. Haz clic en una oferta o prueba el motor 65/35 abajo.",
      simulatorTitle: "Motor Financiero 65/35 y Conciliación Real",
      simulatorDesc: "Prueba en vivo la contabilidad en PostgreSQL (35% Usuario • 20% Fondo Cloud • 45% Utilidad Neta) o sincroniza Travelpayouts.",
      simulatePendingBtn: "Simular Reserva Grupo ($600 / $39 Comisión)",
      simulateConfirmBtn: "Validar Check-out y Liberar Saldo",
      syncTravelpayoutsBtn: "Sincronizar API Travelpayouts",
      loginRequired: "Inicia sesión en Perfil para guardar clics, billetera y canjes.",
    },
    giftcards: {
      title: "Tienda de Gift Cards (Bitrefill v2)",
      subtitle: "Categoría Hoteles y Viajes primero, seguida de Movilidad, Compras, Entretenimiento y Tarjetas Prepago.",
      bannerReady: "¡Ya superaste el mínimo! Disponible para canje: {balance}",
      bannerMissing: "Te faltan {missing} para alcanzar el mínimo de canje ($10.00 USD).",
      minRedeemNote: "Mínimo de canje: $10.00 USD • Créditos de Viaje no retirables",
      categories: {
        hotels_travel: "Hoteles y Viajes",
        mobility: "Movilidad",
        shopping: "Compras",
        entertainment: "Entretenimiento",
        prepaid: "Tarjetas Prepago",
      },
      redeemBtn: "Canjear Gift Card",
      lockedBtn: "Mínimo $10.00 USD",
      confirmTitle: "Confirmar Canje de Gift Card",
      confirmBody: "Vas a canjear {brand} por {amount} USD. Una vez emitido el código, el canje no es reversible.",
      cancelBtn: "Cancelar",
      confirmActionBtn: "Confirmar y Emitir",
      copyCode: "Copiar Código",
      copied: "¡Copiado!",
      myOrdersTitle: "Mis Gift Cards Emitidas",
      instructionsLabel: "Instrucciones de uso",
    },
    profile: {
      modalTitle: "Mi Perfil y Acceso Seguro",
      googleBtn: "Continuar con Google (OAuth Básico)",
      googleHint: "Usa scopes básicos gratuitos (openid, email, profile) con Supabase Auth.",
      orEmail: "O regístrate / ingresa con tu correo",
      fullNameLabel: "Nombre Completo",
      emailLabel: "Correo Electrónico",
      countryLabel: "País / Mercado",
      marketingLabel: "Recibir recordatorios de saldo y ofertas promocionales (opcional)",
      termsLabel: "Acepto los Términos: los Créditos de Viaje no son retirables en efectivo y solo se canjean por Gift Cards.",
      termsRequired: "Debes aceptar los Términos y Condiciones para continuar.",
      saveContinueBtn: "Guardar y Activar Perfil",
      verifiedBadge: "Viajero Verificado",
      quickWallet: "Ir a Mi Billetera",
      quickGiftcards: "Ir a Mis Gift Cards",
      signOut: "Cerrar Sesión",
      legalStatus: "Clickwrap auditado",
    },
    socialProof: {
      redeemedText: "{name} canjeó una Gift Card de ${amount} USD ({brand})",
    },
    footer: {
      disclaimer:
        "Divulgación de Comparador Afiliado: BookBack actúa exclusivamente como comparador de precios turísticos y programa de fidelización comercial. Todas las reservas, cobros y políticas de hospedaje son ejecutados por las OTAs externas (Klook, Booking.com, Agoda, Trip.com, Expedia). No aplica RNT en etapa comparador MVP.",
      creditsNotice:
        "Los Créditos de Viaje se contabilizan en USD, no constituyen dinero en efectivo ni son transferibles a cuentas bancarias; solo se canjean por Gift Cards.",
      termsLink: "Términos y Condiciones",
      privacyLink: "Privacidad",
      affiliateLink: "Divulgación de Afiliados",
    },
  },
  "pt-BR": {
    nav: {
      hotels: "Hotéis",
      wallet: "Minha Carteira",
      giftcards: "Gift Cards",
      howItWorks: "Como Funciona",
      signIn: "Entrar",
      profile: "Perfil",
      availableShort: "Disponível",
    },
    hero: {
      badge: "Comparador Multi-OTA • Créditos de Viagem",
      title: "Compare Hotéis Globais. Ganhe Gift Cards Reais.",
      subtitle:
        "Compartilhamos 35% da nossa comissão real de afiliado como Créditos de Viagem não sacáveis, resgatáveis em Gift Cards da Airbnb, Hotels.com, Klook e mais.",
      destinationLabel: "Destino ou Hotel",
      destinationPlaceholder: "Rio de Janeiro, Nova York, Tóquio, Londres...",
      checkInLabel: "Check-in",
      checkOutLabel: "Check-out",
      adultsLabel: "Adultos",
      childrenLabel: "Crianças",
      roomsLabel: "Quartos",
      searchBtn: "Buscar Hotéis",
      largeGroupTitle: "Aviso para Grupos Grandes",
      largeGroupBody:
        "Grupos acima de 10 hóspedes exigem vários quartos. Sugestão: {rooms} quartos para {guests} pessoas. Disponibilidade exata e tarifas de grupo são confirmadas diretamente no site parceiro.",
      applySuggestedRooms: "Usar {rooms} quartos",
      dateError: "A data de check-out deve ser posterior ao check-in.",
    },
    showcase: {
      title: "Vitrine Comparadora Multi-OTA",
      subtitle: "Compare tarifas globais e veja a recompensa estimada em Gift Card.",
      allMarkets: "Todos os Destinos",
      perNight: "/ noite",
      totalStay: "Total est.",
      estRewardPrefix: "+ Ganhe",
      estRewardSuffix: "est. em Gift Card",
      livePartner: "Parceiro Rastreado ao Vivo",
      directoryCompare: "Referência OTA",
      bookNow: "Ir para Reservar",
      showMoreOtas: "Ver mais OTAs",
      showLessOtas: "Ocultar OTAs",
      saveVsHighest: "Economize {amount} vs maior tarifa",
      noResults: "Nenhum hotel encontrado para este filtro.",
      clearFilters: "Mostrar todos os hotéis",
      starsLabel: "estrelas",
    },
    bridge: {
      title: "Ativando rastreamento de recompensa...",
      subtitle: "Conectando seu sub_id BookBack com {ota} para rastrear seu crédito de 35%.",
      trackingCode: "Referência de Rastreamento",
      redirectingNow: "Abrindo site parceiro",
      cancel: "Cancelar",
    },
    stepsGuide: {
      title: "Como Funciona em 3 Passos",
      step1Title: "1. Compare Tarifas Multi-OTA",
      step1Desc: "Explore hotéis com recompensas estimadas em Gift Card desde a tela inicial.",
      step2Title: "2. Reserve na OTA Oficial",
      step2Desc: "Finalize sua reserva com segurança na Klook ou parceiros com rastreamento sub_id.",
      step3Title: "3. Resgate Gift Cards",
      step3Desc: "Após check-in e check-out validados, resgate Gift Cards a partir de $10 USD.",
    },
    wallet: {
      title: "Carteira de Créditos de Viagem (USD)",
      subtitle: "Contabilidade em USD. Créditos não sacáveis, exclusivos para resgate de Gift Cards.",
      availableTitle: "Saldo Disponível",
      availableNote: "Pronto para resgate imediato (mín. $10.00 USD).",
      pendingTitle: "Saldo Pendente",
      pendingShortExplain: "Liberado após concluir o check-in, check-out e validação do provedor.",
      popoverTitle: "Liberação em 3 Passos",
      popoverStep1: "1. Reserva Detectada: 35% da comissão real entra como Pendente.",
      popoverStep2: "2. Estadia Concluída: Check-in e check-out realizados sem cancelamento.",
      popoverStep3: "3. Validação OTA: Travelpayouts confirma e libera para Disponível.",
      redeemCta: "Resgatar Gift Card",
      ledgerTitle: "Histórico Imutável (Ledger)",
      ledgerEmpty: "Sem movimentações ainda. Teste uma reserva ou o simulador 65/35 abaixo.",
      simulatorTitle: "Motor Financeiro 65/35",
      simulatorDesc: "Teste lançamentos reais no PostgreSQL (35% Usuário • 20% Fundo Cloud • 45% Lucro Líquido).",
      simulatePendingBtn: "Simular Reserva ($600 / $39 Comissão)",
      simulateConfirmBtn: "Confirmar Check-out",
      syncTravelpayoutsBtn: "Sincronizar Travelpayouts",
      loginRequired: "Entre no Perfil para ativar sua carteira.",
    },
    giftcards: {
      title: "Loja de Gift Cards (Bitrefill v2)",
      subtitle: "Hotéis e Viagens primeiro, seguido de Mobilidade, Compras, Entretenimento e Pré-pago.",
      bannerReady: "Você atingiu o mínimo! Disponível: {balance}",
      bannerMissing: "Faltam {missing} para atingir o mínimo de resgate ($10.00 USD).",
      minRedeemNote: "Mínimo: $10.00 USD • Créditos não sacáveis",
      categories: {
        hotels_travel: "Hotéis e Viagens",
        mobility: "Mobilidade",
        shopping: "Compras",
        entertainment: "Entretenimento",
        prepaid: "Cartões Pré-pagos",
      },
      redeemBtn: "Resgatar Gift Card",
      lockedBtn: "Mínimo $10.00 USD",
      confirmTitle: "Confirmar Resgate",
      confirmBody: "Resgatar {brand} de {amount} USD. A emissão do código não é reembolsável.",
      cancelBtn: "Cancelar",
      confirmActionBtn: "Confirmar e Emitir",
      copyCode: "Copiar Código",
      copied: "Copiado!",
      myOrdersTitle: "Meus Gift Cards",
      instructionsLabel: "Como usar",
    },
    profile: {
      modalTitle: "Perfil do Viajante",
      googleBtn: "Continuar com Google (OAuth Básico)",
      googleHint: "Usa escopos gratuitos básicos (openid, email, profile).",
      orEmail: "Ou entre com seu e-mail",
      fullNameLabel: "Nome Completo",
      emailLabel: "E-mail",
      countryLabel: "País / Mercado",
      marketingLabel: "Receber lembretes de saldo e ofertas (opcional)",
      termsLabel: "Aceito os Termos: Créditos de Viagem são resgatáveis apenas por Gift Cards.",
      termsRequired: "Aceite os termos para continuar.",
      saveContinueBtn: "Salvar Perfil",
      verifiedBadge: "Viajante Verificado",
      quickWallet: "Minha Carteira",
      quickGiftcards: "Meus Gift Cards",
      signOut: "Sair",
      legalStatus: "Clickwrap registrado",
    },
    socialProof: {
      redeemedText: "{name} resgatou um Gift Card de ${amount} USD ({brand})",
    },
    footer: {
      disclaimer:
        "Divulgação de Afiliados: BookBack é exclusivamente um comparador de preços turísticos. Todas as reservas e pagamentos ocorrem nas OTAs parceiras (Klook, Booking.com, Agoda, Trip.com, Expedia).",
      creditsNotice: "Créditos de Viagem não são sacáveis em dinheiro e destinam-se apenas a Gift Cards.",
      termsLink: "Termos",
      privacyLink: "Privacidade",
      affiliateLink: "Divulgação de Afiliados",
    },
  },
  "en-GB": {
    nav: {
      hotels: "Hotels",
      wallet: "My Wallet",
      giftcards: "Gift Cards",
      howItWorks: "How It Works",
      signIn: "Sign In",
      profile: "Profile",
      availableShort: "Available",
    },
    hero: {
      badge: "Multi-OTA Comparator • Travel Credits Back",
      title: "Compare Global Hotels. Earn Real Gift Cards.",
      subtitle:
        "We share 35% of our real affiliate commission as non-withdrawable Travel Credits redeemable for Airbnb UK, Hotels.com UK, Klook, and global Gift Cards.",
      destinationLabel: "Destination or Hotel",
      destinationPlaceholder: "London, New York, Tokyo, Cartagena...",
      checkInLabel: "Check-in",
      checkOutLabel: "Check-out",
      adultsLabel: "Adults",
      childrenLabel: "Children",
      roomsLabel: "Rooms",
      searchBtn: "Search Hotels",
      largeGroupTitle: "Large Group Advisory",
      largeGroupBody:
        "Parties over 10 guests require multiple rooms. Suggested setup: {rooms} rooms for {guests} guests. Exact availability and group rates are confirmed on the booking site.",
      applySuggestedRooms: "Apply {rooms} rooms",
      dateError: "Check-out must be after check-in.",
    },
    showcase: {
      title: "Live Multi-OTA Showcase",
      subtitle: "Compare hotel rates across OTAs and preview your estimated Gift Card reward.",
      allMarkets: "All Destinations",
      perNight: "/ night",
      totalStay: "Est. total",
      estRewardPrefix: "+ Earn",
      estRewardSuffix: "est. in Gift Card",
      livePartner: "Live Tracked Partner",
      directoryCompare: "OTA Reference",
      bookNow: "Go to Book",
      showMoreOtas: "View more OTAs",
      showLessOtas: "Hide extra OTAs",
      saveVsHighest: "Save {amount} vs highest OTA",
      noResults: "No hotels matched this filter.",
      clearFilters: "Show all hotels",
      starsLabel: "stars",
    },
    bridge: {
      title: "Activating reward tracking...",
      subtitle: "Linking your BookBack sub_id with {ota} to track your 35% commission share.",
      trackingCode: "Tracking Reference",
      redirectingNow: "Opening partner site",
      cancel: "Cancel",
    },
    stepsGuide: {
      title: "How BookBack Works in 3 Steps",
      step1Title: "1. Compare Multi-OTA Rates",
      step1Desc: "Browse featured hotels with clear estimated Gift Card rewards.",
      step2Title: "2. Book on Partner OTA",
      step2Desc: "Pay securely on Klook or partner OTAs with verified sub_id tracking.",
      step3Title: "3. Redeem Gift Cards",
      step3Desc: "After check-in & check-out validation, redeem Gift Cards from $10 USD.",
    },
    wallet: {
      title: "Travel Credits Wallet (USD Ledger)",
      subtitle: "Internal accounting in USD. Non-withdrawable Travel Credits redeemable solely for Gift Cards.",
      availableTitle: "Available Balance",
      availableNote: "Ready for instant Gift Card redemption (min. $10.00 USD).",
      pendingTitle: "Pending Balance",
      pendingShortExplain: "Released after completing check-in, check-out, and partner validation.",
      popoverTitle: "3-Step Release Process",
      popoverStep1: "1. Booking Detected: 35% of real commission enters Pending Balance.",
      popoverStep2: "2. Stay Completed: Check-in and check-out completed without cancellation.",
      popoverStep3: "3. Partner Settled: Travelpayouts settles payout into Available Balance.",
      redeemCta: "Redeem Gift Card",
      ledgerTitle: "Immutable Ledger History",
      ledgerEmpty: "No ledger entries yet.",
      simulatorTitle: "65/35 Financial Engine Test",
      simulatorDesc: "Test real PostgreSQL ledger splits (35% User • 20% Cloud Fund • 45% Net Profit).",
      simulatePendingBtn: "Simulate Tracked Booking ($600 / $39 Profit)",
      simulateConfirmBtn: "Confirm Check-out & Release",
      syncTravelpayoutsBtn: "Sync Travelpayouts API",
      loginRequired: "Sign in to link your wallet and Gift Cards.",
    },
    giftcards: {
      title: "Gift Card Store (Bitrefill v2)",
      subtitle: "Hotels & Travel first, followed by Mobility, Shopping, Entertainment, and Prepaid.",
      bannerReady: "Ready to redeem! Available: {balance}",
      bannerMissing: "You need {missing} more to reach the $10.00 USD minimum.",
      minRedeemNote: "Minimum redemption: $10.00 USD",
      categories: {
        hotels_travel: "Hotels & Travel",
        mobility: "Mobility",
        shopping: "Shopping",
        entertainment: "Entertainment",
        prepaid: "Prepaid Cards",
      },
      redeemBtn: "Redeem Gift Card",
      lockedBtn: "Min. $10.00 USD Required",
      confirmTitle: "Confirm Gift Card Redemption",
      confirmBody: "Redeem {brand} for {amount} USD. Digital codes are non-refundable.",
      cancelBtn: "Cancel",
      confirmActionBtn: "Confirm & Issue",
      copyCode: "Copy Code",
      copied: "Copied!",
      myOrdersTitle: "My Issued Gift Cards",
      instructionsLabel: "Redemption instructions",
    },
    profile: {
      modalTitle: "Traveler Profile",
      googleBtn: "Continue with Google (Basic OAuth)",
      googleHint: "Free basic scopes (openid, email, profile) via Supabase Auth.",
      orEmail: "Or continue with email",
      fullNameLabel: "Full Name",
      emailLabel: "Email Address",
      countryLabel: "Country / Market",
      marketingLabel: "Receive optional travel credit reminders & deals",
      termsLabel: "I accept the Terms: Travel Credits are redeemable only for Gift Cards.",
      termsRequired: "Please accept the terms to proceed.",
      saveContinueBtn: "Save & Activate Profile",
      verifiedBadge: "Verified Traveller",
      quickWallet: "Go to My Wallet",
      quickGiftcards: "Go to Gift Cards",
      signOut: "Sign Out",
      legalStatus: "Clickwrap audited",
    },
    socialProof: {
      redeemedText: "{name} redeemed a ${amount} USD {brand} Gift Card",
    },
    footer: {
      disclaimer:
        "Affiliate Comparator Disclosure: BookBack acts solely as a travel comparator. All bookings and payments are handled directly by external OTAs (Klook, Booking.com, Agoda, Trip.com, Expedia).",
      creditsNotice: "Travel Credits are non-withdrawable loyalty units redeemable only for Gift Cards.",
      termsLink: "Terms & Conditions",
      privacyLink: "Privacy Policy",
      affiliateLink: "Affiliate Disclosure",
    },
  },
  "zh-CN": {
    nav: {
      hotels: "酒店比价",
      wallet: "我的钱包",
      giftcards: "礼品卡商店",
      howItWorks: "运作方式",
      signIn: "登录",
      profile: "个人中心",
      availableShort: "可用余额",
    },
    hero: {
      badge: "多平台酒店比价 • 旅游积分回馈",
      title: "全球酒店实时比价，赢取真实礼品卡",
      subtitle:
        "我们将真实联盟佣金的 35% 作为不可提现的旅游积分回馈给您，可用于兑换 Airbnb、Hotels.com、Klook 及全球热门礼品卡。",
      destinationLabel: "目的地或酒店",
      destinationPlaceholder: "上海、东京、纽约、伦敦、卡塔赫纳...",
      checkInLabel: "入住日期",
      checkOutLabel: "退房日期",
      adultsLabel: "成人",
      childrenLabel: "儿童",
      roomsLabel: "房间数",
      searchBtn: "搜索酒店",
      largeGroupTitle: "大型团队预订提示",
      largeGroupBody:
        "超过 10 位住客需要预订多间客房。系统建议：{guests} 位住客分配 {rooms} 间房。具体房态、床型分布和团队价格以合作预订网站为准。",
      applySuggestedRooms: "应用 {rooms} 间房",
      dateError: "退房日期必须晚于入住日期。",
    },
    showcase: {
      title: "多平台比价精选橱窗",
      subtitle: "无需先搜索即可对比全球 OTA 价格与预估礼品卡奖励。",
      allMarkets: "全部目的地",
      perNight: "/ 晚",
      totalStay: "预估总价",
      estRewardPrefix: "+ 预计返还",
      estRewardSuffix: "礼品卡额度",
      livePartner: "实时追踪合作伙伴",
      directoryCompare: "OTA 参考比价",
      bookNow: "前往预订",
      showMoreOtas: "展开更多 OTA",
      showLessOtas: "收起 OTA",
      saveVsHighest: "比最高价平台省 {amount}",
      noResults: "未找到匹配的酒店，请尝试清除筛选条件。",
      clearFilters: "显示全部酒店",
      starsLabel: "星级",
    },
    bridge: {
      title: "正在激活奖励追踪...",
      subtitle: "正在将您的 BookBack 追踪标识 (sub_id) 与 {ota} 关联，以确保 35% 佣金返还准确记录。",
      trackingCode: "追踪编号",
      redirectingNow: "即将跳转合作平台",
      cancel: "取消",
    },
    stepsGuide: {
      title: "BookBack 三步赚取礼品卡",
      step1Title: "1. 对比多平台价格",
      step1Desc: "在首页即可直观比较不同 OTA 报价与预估礼品卡奖励。",
      step2Title: "2. 在官方 OTA 完成预订",
      step2Desc: "通过带有 sub_id 追踪的 Klook 或合作平台安全支付。",
      step3Title: "3. 兑换数字礼品卡",
      step3Desc: "完成入住与退房并经平台确认后，满 $10 USD 即可通过 Bitrefill 兑换。",
    },
    wallet: {
      title: "旅游积分钱包（USD 账本）",
      subtitle: "内部账务统一以美元（USD）结算，积分不可提现，仅限兑换礼品卡。",
      availableTitle: "可用余额",
      availableNote: "可立即兑换礼品卡（最低 $10.00 USD）。",
      pendingTitle: "待释放余额",
      pendingShortExplain: "完成入住、退房及合作平台结算验证后自动释放。",
      popoverTitle: "奖励释放 3 步骤",
      popoverStep1: "1. 检测到预订：真实佣金的 35% 计入待释放余额。",
      popoverStep2: "2. 完成入住：旅客按期完成入住和退房且未取消订单。",
      popoverStep3: "3. 平台结算：Travelpayouts 确认佣金后释放至可用余额。",
      redeemCta: "兑换礼品卡",
      ledgerTitle: "不可篡改账本明细",
      ledgerEmpty: "暂无账户流水。点击酒店报价或运行下方 65/35 财务分账测试。",
      simulatorTitle: "65/35 财务分账引擎测试",
      simulatorDesc: "实时验证 PostgreSQL 3FN 账本记录（35% 用户 • 20% 云扩展基金 • 45% 平台净利润）。",
      simulatePendingBtn: "模拟团队预订 ($600 / $39 佣金)",
      simulateConfirmBtn: "验证退房并释放余额",
      syncTravelpayoutsBtn: "同步 Travelpayouts API",
      loginRequired: "请在个人中心登录后绑定您的钱包与礼品卡。",
    },
    giftcards: {
      title: "礼品卡兑换商店 (Bitrefill v2)",
      subtitle: "优先展示「酒店与旅行」分类，其次为出行、购物、娱乐和预付卡。",
      bannerReady: "已达兑换门槛！当前可用余额：{balance}",
      bannerMissing: "还差 {missing} 即可达到 $10.00 USD 最低兑换门槛。",
      minRedeemNote: "最低兑换门槛：$10.00 USD • 不可提现旅游积分",
      categories: {
        hotels_travel: "酒店与旅行",
        mobility: "交通出行",
        shopping: "购物百货",
        entertainment: "影音娱乐",
        prepaid: "虚拟预付卡",
      },
      redeemBtn: "立即兑换",
      lockedBtn: "需满 $10.00 USD",
      confirmTitle: "确认兑换礼品卡",
      confirmBody: "确认使用可用余额兑换 {amount} USD 的 {brand} 礼品卡。发码后不可退回。",
      cancelBtn: "取消",
      confirmActionBtn: "确认并发放",
      copyCode: "复制兑换码",
      copied: "已复制！",
      myOrdersTitle: "我已兑换的礼品卡",
      instructionsLabel: "使用说明",
    },
    profile: {
      modalTitle: "旅客个人中心与登录",
      googleBtn: "使用 Google 一键登录 (基础 OAuth)",
      googleHint: "通过 Supabase Auth 仅申请免费基础权限 (openid, email, profile)。",
      orEmail: "或使用邮箱注册 / 登录",
      fullNameLabel: "姓名",
      emailLabel: "电子邮箱",
      countryLabel: "国家 / 市场",
      marketingLabel: "接收余额提醒与目的地优惠通知（可选订阅）",
      termsLabel: "我同意平台条款：旅游积分不可提现，仅可用于兑换礼品卡。",
      termsRequired: "请先同意条款与条件。",
      saveContinueBtn: "保存并激活账户",
      verifiedBadge: "已验证旅客",
      quickWallet: "查看我的钱包",
      quickGiftcards: "查看礼品卡",
      signOut: "退出登录",
      legalStatus: "已记录合规授权",
    },
    socialProof: {
      redeemedText: "{name} 刚刚兑换了 ${amount} USD 的 {brand} 礼品卡",
    },
    footer: {
      disclaimer:
        "联盟比价声明：BookBack 仅作为独立酒店比价与商业回馈平台运营。所有预订、收款及住宿政策均由外部 OTA（Klook、Booking.com、Agoda、Trip.com、Expedia）直接执行。",
      creditsNotice: "旅游积分以美元计价，不可提现至银行账户或电子钱包，仅可兑换数字礼品卡。",
      termsLink: "服务条款",
      privacyLink: "隐私政策",
      affiliateLink: "联盟披露",
    },
  },
  "ja-JP": {
    nav: {
      hotels: "ホテル比較",
      wallet: "ウォレット",
      giftcards: "ギフトカード",
      howItWorks: "仕組み",
      signIn: "ログイン",
      profile: "プロフィール",
      availableShort: "利用可能",
    },
    hero: {
      badge: "マルチOTA比較 • トラベルクレジット還元",
      title: "世界のホテルを比較して、ギフトカードを獲得。",
      subtitle:
        "実際のアフィリエイト報酬の35%を、現金化不可のトラベルクレジットとして還元。Airbnb、Hotels.com、Klookなどのギフトカードと交換できます。",
      destinationLabel: "目的地またはホテル名",
      destinationPlaceholder: "東京、ニューヨーク、ロンドン、上海...",
      checkInLabel: "チェックイン",
      checkOutLabel: "チェックアウト",
      adultsLabel: "大人",
      childrenLabel: "子ども",
      roomsLabel: "部屋数",
      searchBtn: "ホテルを検索",
      largeGroupTitle: "大人数グループのご案内",
      largeGroupBody:
        "10名様以上のグループには複数室が必要です。推奨：{guests}名様に対して{rooms}室。正確な空室状況と団体料金は予約サイトでご確認ください。",
      applySuggestedRooms: "{rooms}室を適用",
      dateError: "チェックアウト日はチェックイン日より後にしてください。",
    },
    showcase: {
      title: "マルチOTA リアルタイム比較ショーケース",
      subtitle: "検索前でも主要OTAの料金と推定ギフトカード還元額を一覧比較できます。",
      allMarkets: "すべての目的地",
      perNight: "/ 泊",
      totalStay: "推定合計",
      estRewardPrefix: "+ 推定",
      estRewardSuffix: "ギフトカード還元",
      livePartner: "公式トラッキング提携",
      directoryCompare: "OTA 参考料金",
      bookNow: "予約サイトへ",
      showMoreOtas: "他のOTAを見る",
      showLessOtas: "閉じる",
      saveVsHighest: "最高値より {amount} お得",
      noResults: "条件に一致するホテルが見つかりませんでした。",
      clearFilters: "すべてのホテルを表示",
      starsLabel: "つ星",
    },
    bridge: {
      title: "報酬トラッキングを有効化しています...",
      subtitle: "35%の報酬還元を記録するため、BookBack識別子 (sub_id) を {ota} に連携しています。",
      trackingCode: "トラッキング番号",
      redirectingNow: "予約サイトを開いています",
      cancel: "キャンセル",
    },
    stepsGuide: {
      title: "BookBack ご利用の3ステップ",
      step1Title: "1. マルチOTAで料金比較",
      step1Desc: "ホテルごとの宿泊料金と推定ギフトカード還元額を比較します。",
      step2Title: "2. 公式OTAで予約完了",
      step2Desc: "sub_id トラッキング付きの Klook 等で安全に予約・決済します。",
      step3Title: "3. ギフトカードと交換",
      step3Desc: "チェックイン・チェックアウト完了後、$10 USD から Bitrefill で即時交換。",
    },
    wallet: {
      title: "トラベルクレジット・ウォレット (USD管理)",
      subtitle: "内部会計はすべてUSD建てです。現金引出不可・ギフトカード交換専用クレジットです。",
      availableTitle: "利用可能残高",
      availableNote: "即時ギフトカード交換可能（最低 $10.00 USD）。",
      pendingTitle: "保留中残高",
      pendingShortExplain: "チェックイン・チェックアウト完了および提携先の確定後に利用可能へ移行します。",
      popoverTitle: "残高確定の3ステップ",
      popoverStep1: "1. 予約検知：実手数料の35%が保留中残高に計上されます。",
      popoverStep2: "2. 宿泊完了：キャンセルなしでチェックイン・アウトを完了します。",
      popoverStep3: "3. 提携先承認：Travelpayouts の確定後に利用可能残高へ移行します。",
      redeemCta: "ギフトカード交換",
      ledgerTitle: "取引台帳 (3FN Ledger)",
      ledgerEmpty: "取引履歴はまだありません。",
      simulatorTitle: "65/35 収益分配エンジン検証",
      simulatorDesc: "PostgreSQL台帳（35% ユーザー・20% クラウド基金・45% 純利益）をテストします。",
      simulatePendingBtn: "団体予約をテスト ($600 / $39 報酬)",
      simulateConfirmBtn: "チェックアウト確定・残高解放",
      syncTravelpayoutsBtn: "Travelpayouts API 同期",
      loginRequired: "ウォレットを利用するにはプロフィールからログインしてください。",
    },
    giftcards: {
      title: "ギフトカード交換ストア (Bitrefill v2)",
      subtitle: "「ホテル・旅行」を最上部に、モビリティ、ショッピング、エンタメ、プリペイドを掲載。",
      bannerReady: "交換可能です！利用可能残高：{balance}",
      bannerMissing: "最低交換額（$10.00 USD）まであと {missing} です。",
      minRedeemNote: "最低交換額：$10.00 USD • 現金化不可",
      categories: {
        hotels_travel: "ホテル・旅行",
        mobility: "移動・モビリティ",
        shopping: "ショッピング",
        entertainment: "エンタメ",
        prepaid: "プリペイド",
      },
      redeemBtn: "交換する",
      lockedBtn: "最低 $10.00 USD 必要",
      confirmTitle: "ギフトカード交換の確認",
      confirmBody: "{brand}（{amount} USD）と交換します。発行後のキャンセルはできません。",
      cancelBtn: "キャンセル",
      confirmActionBtn: "確定してコード発行",
      copyCode: "コードをコピー",
      copied: "コピーしました！",
      myOrdersTitle: "発行済みギフトカード",
      instructionsLabel: "ご利用方法",
    },
    profile: {
      modalTitle: "プロフィール・ログイン",
      googleBtn: "Google で続行 (基本 OAuth)",
      googleHint: "Supabase Auth の無料基本スコープ (openid, email, profile) のみ使用。",
      orEmail: "またはメールアドレスで登録",
      fullNameLabel: "お名前",
      emailLabel: "メールアドレス",
      countryLabel: "国・地域",
      marketingLabel: "残高リマインダーやお得な宿泊情報を受け取る（任意）",
      termsLabel: "利用規約に同意します（トラベルクレジットはギフトカード交換専用です）。",
      termsRequired: "利用規約への同意が必要です。",
      saveContinueBtn: "保存して有効化",
      verifiedBadge: "認証済みトラベラー",
      quickWallet: "ウォレットへ",
      quickGiftcards: "ギフトカードへ",
      signOut: "ログアウト",
      legalStatus: "規約同意記録済み",
    },
    socialProof: {
      redeemedText: "{name} さんが ${amount} USD の {brand} ギフトカードを交換しました",
    },
    footer: {
      disclaimer:
        "アフィリエイト比較開示：BookBack は独立した宿泊料金比較プラットフォームです。予約および決済は外部OTA（Klook、Booking.com、Agoda、Trip.com、Expedia）によって直接行われます。",
      creditsNotice: "トラベルクレジットは現金化できず、デジタルギフトカードとの交換のみに使用できます。",
      termsLink: "利用規約",
      privacyLink: "プライバシー",
      affiliateLink: "アフィリエイト開示",
    },
  },
};
