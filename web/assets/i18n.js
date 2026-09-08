const RELEASE_URL = "https://github.com/maga32/AnyKaraoke/releases/latest";

const messages = {
  ko: {
    mainScreen:"AnyKaraoke 메인 화면", noSongs:"예약된 곡이 없습니다", noNext:"다음 곡 없음", connecting:"연결 중", connected:"연결됨", reconnecting:"재연결 중", fullscreen:"전체 화면", youtubePlayer:"YouTube 음악 영상", reserveAtLink:"아래 링크에서 곡을 예약하세요", remotePreparing:"리모컨 주소 준비 중", queuedSongs:"예약곡", queueEmpty:"예약된 다음 곡이 없습니다", remoteConnect:"리모컨 연결", addressPreparing:"주소 준비 중", enablePitchTitle:"키 변경 기능을 활성화할까요?", enablePitchBody:"음원 변환을 위해 오디오 공유가 필요합니다. 확인하면 피치 처리창이 열립니다.", useWithoutPitch:"키 변경 없이 사용", confirmStart:"확인하고 시작", songsCount:"{count}곡", keyStatus:"키 {key}", popupBlocked:"피치 처리창이 차단됐습니다. 팝업을 허용하고 다시 시도해 주세요.", restoreFailed:"이전 예약 목록을 불러오지 못했습니다.", fullscreenFailed:"이 브라우저에서는 전체 화면을 시작할 수 없습니다.", invalidVideo:"올바르지 않은 YouTube 영상 주소입니다.", html5Unavailable:"이 영상은 HTML5 플레이어에서 재생할 수 없습니다.", unavailableVideo:"삭제되었거나 비공개인 영상입니다.", embedDenied:"영상 소유자가 외부 사이트 재생을 허용하지 않았습니다.", unidentifiedRequest:"YouTube가 이 사이트의 재생 요청을 식별하지 못했습니다.", cannotPlay:"영상을 재생할 수 없습니다.", cancelFromRemote:"리모컨에서 취소해 주세요.", youtubeLoadFailed:"YouTube 플레이어를 불러오지 못했습니다.",
    remoteTitle:"AnyKaraoke 리모컨", roomNotFound:"방을 찾을 수 없습니다", scanAgain:"메인 화면의 QR 코드를 다시 스캔해 주세요.", openMain:"메인 화면 열기", reserveSong:"곡 예약", youtubeLink:"YouTube 링크", check:"확인", songTitle:"곡 제목", enterSongTitle:"곡 제목을 입력하세요", reserve:"예약", priorityReserve:"우선 예약", playbackControl:"재생 제어", play:"재생", cancel:"취소", pause:"일시정지", phraseJump:"마디점프", keyControl:"키 조절", keyDown:"키 내림", originalKey:"원키", keyUp:"키 올림", tempoControl:"템포 조절", tempoDown:"느리게", normalTempo:"원속도", tempoUp:"빠르게", tempoStatus:"템포 {tempo}", mainDisplay:"메인 화면", openList:"목록 보기", closeList:"목록 닫기", reservationList:"예약 목록", noReservedSongs:"예약된 곡이 없습니다", cancelReservation:"{title} 예약 취소", enterYoutube:"지원하는 YouTube 링크를 입력해 주세요.", checking:"조회 중", checkingVideo:"영상 정보와 외부 재생 가능 여부를 확인하고 있습니다…", titleManual:"제목을 자동으로 가져오지 못했습니다. 직접 입력해 주세요.", cannotReserveEmbed:"영상 소유자가 외부 사이트 재생을 허용하지 않아 예약할 수 없습니다.", cannotReserveUnavailable:"삭제되었거나 비공개인 영상이라 예약할 수 없습니다.", cannotReservePlayer:"이 영상은 현재 사이트의 플레이어에서 재생할 수 없습니다.", checkTimeout:"재생 가능 여부를 확인하지 못했습니다. 다시 시도해 주세요.", videoChecked:"영상 정보를 확인했습니다.", linkChanged:"링크가 변경되었습니다. 다시 확인해 주세요.", titleRequired:"곡 제목을 입력해 주세요.", reserveSent:"예약을 전송했습니다.", prioritySent:"우선 예약을 전송했습니다.", commandSent:"{command} 전송", checkerLoadFailed:"YouTube 검사기를 불러오지 못했습니다.",
    receiverTitle:"음정변환 리시버", receiverGuide:"아래 버튼을 누른 뒤 <strong>AnyKaraoke 탭</strong>을 선택해 주세요.", startAudioShare:"오디오 공유 시작", waiting:"대기 중", unsupportedHelp:`다른 브라우저 또는 <a href="${RELEASE_URL}" target="_blank" rel="noopener noreferrer">App</a>을 이용해주세요.`, keepReceiverOpen:"AnyKaraoke를 사용하는 동안 이 창을 닫지 마세요.", restartAudioShare:"오디오 공유 다시 시작", unsupportedAudio:"이 브라우저는 오디오 공유를 지원하지 않습니다.", audioNotShared:"오디오가 공유되지 않았습니다. '탭 오디오 공유'를 켜고 다시 시도해 주세요.", audioStopped:"오디오 공유가 중지되었습니다.", processing:"키 {key} · 처리 중", waitingApproval:"오디오 공유 승인 대기 중", pitchStartFailed:"피치 처리를 시작하지 못했습니다.", invalidConnection:"올바른 AnyKaraoke 연결 정보가 없습니다.", processingButton:"피치 처리 중", invalidRoom:"유효하지 않은 방 ID입니다.", invalidMessage:"전송할 메시지 형식이 올바르지 않습니다.", sendFailed:"dweet 전송 실패 ({status})"
  },
  en: {
    mainScreen:"AnyKaraoke main screen", noSongs:"No songs queued", noNext:"No next song", connecting:"Connecting", connected:"Connected", reconnecting:"Reconnecting", fullscreen:"Full screen", youtubePlayer:"YouTube music video", reserveAtLink:"Reserve a song using the link below", remotePreparing:"Preparing remote URL", queuedSongs:"Queue", queueEmpty:"No upcoming songs", remoteConnect:"Connect remote", addressPreparing:"Preparing address", enablePitchTitle:"Enable pitch control?", enablePitchBody:"Audio sharing is required to transform the sound. A receiver window will open.", useWithoutPitch:"Continue without pitch", confirmStart:"Confirm and start", songsCount:"{count} songs", keyStatus:"Key {key}", popupBlocked:"The receiver window was blocked. Allow pop-ups and try again.", restoreFailed:"Could not restore the previous queue.", fullscreenFailed:"Full screen is unavailable in this browser.", invalidVideo:"Invalid YouTube video URL.", html5Unavailable:"This video cannot play in the HTML5 player.", unavailableVideo:"This video was removed or is private.", embedDenied:"The owner does not allow embedded playback.", unidentifiedRequest:"YouTube could not identify this site's playback request.", cannotPlay:"This video cannot be played.", cancelFromRemote:"Cancel it from the remote.", youtubeLoadFailed:"Could not load the YouTube player.",
    remoteTitle:"AnyKaraoke Remote", roomNotFound:"Room not found", scanAgain:"Scan the QR code on the main screen again.", openMain:"Open main screen", reserveSong:"Reserve song", youtubeLink:"YouTube link", check:"Check", songTitle:"Song title", enterSongTitle:"Enter a song title", reserve:"Reserve", priorityReserve:"Priority", playbackControl:"Playback", play:"Play", cancel:"Cancel", pause:"Pause", phraseJump:"Skip 5 sec", keyControl:"Key control", keyDown:"Key down", originalKey:"Original key", keyUp:"Key up", tempoControl:"Tempo control", tempoDown:"Slower", normalTempo:"Normal speed", tempoUp:"Faster", tempoStatus:"Tempo {tempo}", mainDisplay:"Main screen", openList:"Show list", closeList:"Hide list", reservationList:"Queue", noReservedSongs:"No songs queued", cancelReservation:"Cancel {title}", enterYoutube:"Enter a supported YouTube link.", checking:"Checking", checkingVideo:"Checking video information and embed availability…", titleManual:"Could not retrieve the title. Enter it manually.", cannotReserveEmbed:"This video cannot be reserved because embedded playback is disabled.", cannotReserveUnavailable:"This video was removed or is private.", cannotReservePlayer:"This video cannot play in the site player.", checkTimeout:"Could not verify playback. Try again.", videoChecked:"Video verified.", linkChanged:"The link changed. Check it again.", titleRequired:"Enter a song title.", reserveSent:"Reservation sent.", prioritySent:"Priority reservation sent.", commandSent:"Sent: {command}", checkerLoadFailed:"Could not load the YouTube checker.",
    receiverTitle:"Pitch Conversion Receiver", receiverGuide:"Press the button below, then select the <strong>AnyKaraoke tab</strong>.", startAudioShare:"Start audio sharing", waiting:"Waiting", unsupportedHelp:`Use another browser or the <a href="${RELEASE_URL}" target="_blank" rel="noopener noreferrer">App</a>.`, keepReceiverOpen:"Keep this window open while using AnyKaraoke.", restartAudioShare:"Restart audio sharing", unsupportedAudio:"This browser does not support audio sharing.", audioNotShared:"Audio was not shared. Enable 'Share tab audio' and try again.", audioStopped:"Audio sharing stopped.", processing:"Key {key} · Processing", waitingApproval:"Waiting for audio sharing approval", pitchStartFailed:"Could not start pitch processing.", invalidConnection:"Invalid AnyKaraoke connection information.", processingButton:"Processing pitch", invalidRoom:"Invalid room ID.", invalidMessage:"Invalid message format.", sendFailed:"dweet send failed ({status})"
  }
};

const localeNames = ["ja", "zh", "es", "pt", "id", "fr"];
const translations = {
  ja: ["予約された曲はありません","次の曲はありません","接続中","接続済み","再接続中","下のリンクから曲を予約してください","予約曲","次の予約曲はありません","リモコン接続","キー変更を有効にしますか？","音程変換にはオーディオ共有が必要です。レシーバーウィンドウが開きます。","キー変更なしで使用","確認して開始","再生","キャンセル","一時停止","5秒スキップ","キーを下げる","原曲キー","キーを上げる","リスト表示","リストを閉じる","曲を予約","優先予約","音程変換レシーバー","下のボタンを押して、<strong>AnyKaraokeタブ</strong>を選択してください。","オーディオ共有を開始","待機中","AnyKaraokeの使用中はこのウィンドウを閉じないでください。"],
  zh: ["没有预约歌曲","没有下一首歌曲","正在连接","已连接","正在重新连接","请使用下方链接预约歌曲","预约歌曲","没有后续预约歌曲","连接遥控器","要启用音调调整吗？","音频转换需要共享音频。将打开一个接收器窗口。","不调整音调继续","确认并开始","播放","取消","暂停","快进5秒","降调","原调","升调","显示列表","关闭列表","预约歌曲","优先预约","音调转换接收器","点击下方按钮，然后选择<strong>AnyKaraoke标签页</strong>。","开始共享音频","等待中","使用AnyKaraoke时请勿关闭此窗口。"],
  es: ["No hay canciones reservadas","No hay siguiente canción","Conectando","Conectado","Reconectando","Reserva una canción con el enlace de abajo","Canciones reservadas","No hay próximas canciones","Conectar mando","¿Activar el cambio de tono?","Se necesita compartir audio para transformar el sonido. Se abrirá una ventana receptora.","Usar sin cambiar tono","Confirmar e iniciar","Reproducir","Cancelar","Pausa","Avanzar 5 s","Bajar tono","Tono original","Subir tono","Mostrar lista","Cerrar lista","Reservar canción","Reserva prioritaria","Receptor de cambio de tono","Pulsa el botón y selecciona la <strong>pestaña AnyKaraoke</strong>.","Compartir audio","En espera","No cierres esta ventana mientras usas AnyKaraoke."],
  pt: ["Nenhuma música reservada","Sem próxima música","Conectando","Conectado","Reconectando","Reserve uma música pelo link abaixo","Músicas reservadas","Não há próximas músicas","Conectar controle","Ativar alteração de tom?","O compartilhamento de áudio é necessário. Uma janela receptora será aberta.","Usar sem alterar o tom","Confirmar e iniciar","Reproduzir","Cancelar","Pausar","Avançar 5 s","Baixar tom","Tom original","Subir tom","Mostrar lista","Fechar lista","Reservar música","Reserva prioritária","Receptor de alteração de tom","Pressione o botão e selecione a <strong>aba AnyKaraoke</strong>.","Iniciar compartilhamento de áudio","Aguardando","Não feche esta janela enquanto usa o AnyKaraoke."],
  id: ["Belum ada lagu","Tidak ada lagu berikutnya","Menghubungkan","Terhubung","Menghubungkan kembali","Pesan lagu melalui tautan di bawah","Daftar lagu","Tidak ada lagu berikutnya","Hubungkan remote","Aktifkan perubahan nada?","Berbagi audio diperlukan untuk mengubah suara. Jendela penerima akan dibuka.","Gunakan tanpa ubah nada","Konfirmasi dan mulai","Putar","Batal","Jeda","Maju 5 detik","Turunkan nada","Nada asli","Naikkan nada","Tampilkan daftar","Tutup daftar","Pesan lagu","Pesanan prioritas","Penerima pengubah nada","Tekan tombol lalu pilih <strong>tab AnyKaraoke</strong>.","Mulai berbagi audio","Menunggu","Jangan tutup jendela ini saat menggunakan AnyKaraoke."],
  fr: ["Aucune chanson réservée","Aucune chanson suivante","Connexion","Connecté","Reconnexion","Réservez un titre avec le lien ci-dessous","Titres réservés","Aucun prochain titre","Connecter la télécommande","Activer le changement de tonalité ?","Le partage audio est nécessaire. Une fenêtre de réception va s’ouvrir.","Continuer sans changement","Confirmer et démarrer","Lecture","Annuler","Pause","Avancer de 5 s","Baisser la tonalité","Tonalité originale","Monter la tonalité","Afficher la liste","Fermer la liste","Réserver un titre","Réservation prioritaire","Récepteur de tonalité","Appuyez sur le bouton puis sélectionnez <strong>l’onglet AnyKaraoke</strong>.","Démarrer le partage audio","En attente","Gardez cette fenêtre ouverte pendant l’utilisation d’AnyKaraoke."]
};

const mappedKeys = ["noSongs","noNext","connecting","connected","reconnecting","reserveAtLink","queuedSongs","queueEmpty","remoteConnect","enablePitchTitle","enablePitchBody","useWithoutPitch","confirmStart","play","cancel","pause","phraseJump","keyDown","originalKey","keyUp","openList","closeList","reserveSong","priorityReserve","receiverTitle","receiverGuide","startAudioShare","waiting","keepReceiverOpen"];
for (const locale of localeNames) {
  messages[locale] = { ...messages.en };
  mappedKeys.forEach((key, index) => { messages[locale][key] = translations[locale][index]; });
}

const extraKeys = ["remoteTitle","roomNotFound","scanAgain","openMain","youtubeLink","check","songTitle","enterSongTitle","reserve","playbackControl","keyControl","mainDisplay","reservationList","noReservedSongs","fullscreen","youtubePlayer","addressPreparing","songsCount","restartAudioShare","processingButton"];
const extras = {
  ja:["AnyKaraoke リモコン","ルームが見つかりません","メイン画面のQRコードをもう一度読み取ってください。","メイン画面を開く","YouTubeリンク","確認","曲名","曲名を入力してください","予約","再生操作","キー調整","メイン画面","予約リスト","予約された曲はありません","全画面","YouTube音楽映像","アドレス準備中","{count}曲","オーディオ共有を再開","音程処理中"],
  zh:["AnyKaraoke 遥控器","找不到房间","请重新扫描主屏幕上的二维码。","打开主屏幕","YouTube链接","检查","歌曲标题","请输入歌曲标题","预约","播放控制","音调控制","主屏幕","预约列表","没有预约歌曲","全屏","YouTube音乐视频","正在准备地址","{count}首","重新共享音频","正在处理音调"],
  es:["Mando de AnyKaraoke","Sala no encontrada","Vuelve a escanear el código QR de la pantalla principal.","Abrir pantalla principal","Enlace de YouTube","Comprobar","Título","Introduce el título","Reservar","Control de reproducción","Control de tono","Pantalla principal","Lista de reservas","No hay canciones reservadas","Pantalla completa","Vídeo musical de YouTube","Preparando dirección","{count} canciones","Reiniciar audio compartido","Procesando tono"],
  pt:["Controle AnyKaraoke","Sala não encontrada","Leia novamente o QR code da tela principal.","Abrir tela principal","Link do YouTube","Verificar","Título da música","Digite o título","Reservar","Controle de reprodução","Controle de tom","Tela principal","Lista de reservas","Nenhuma música reservada","Tela cheia","Vídeo musical do YouTube","Preparando endereço","{count} músicas","Reiniciar compartilhamento","Processando tom"],
  id:["Remote AnyKaraoke","Ruang tidak ditemukan","Pindai lagi kode QR di layar utama.","Buka layar utama","Tautan YouTube","Periksa","Judul lagu","Masukkan judul lagu","Pesan","Kontrol pemutaran","Kontrol nada","Layar utama","Daftar pesanan","Belum ada lagu","Layar penuh","Video musik YouTube","Menyiapkan alamat","{count} lagu","Mulai ulang berbagi audio","Memproses nada"],
  fr:["Télécommande AnyKaraoke","Salle introuvable","Scannez à nouveau le QR code de l’écran principal.","Ouvrir l’écran principal","Lien YouTube","Vérifier","Titre","Saisissez le titre","Réserver","Commandes de lecture","Réglage de tonalité","Écran principal","Liste des réservations","Aucun titre réservé","Plein écran","Vidéo musicale YouTube","Préparation de l’adresse","{count} titres","Relancer le partage audio","Traitement de la tonalité"]
};
for (const locale of localeNames) extraKeys.forEach((key, index) => { messages[locale][key] = extras[locale][index]; });

const fullscreenUseF11 = {
  ko: "Linux에서는 F11을 눌러 전체 화면을 사용해 주세요.",
  en: "Press F11 to use full screen on Linux.",
  ja: "LinuxではF11キーを押して全画面表示にしてください。",
  zh: "在 Linux 上请按 F11 进入全屏。",
  es: "Pulsa F11 para usar la pantalla completa en Linux.",
  pt: "Pressione F11 para usar a tela cheia no Linux.",
  id: "Tekan F11 untuk menggunakan layar penuh di Linux.",
  fr: "Appuyez sur F11 pour utiliser le plein écran sous Linux."
};
for (const locale of Object.keys(fullscreenUseF11)) {
  messages[locale].fullscreenUseF11 = fullscreenUseF11[locale];
}

const tempoTranslations = {
  ja:["テンポ調整","遅く","標準速度","速く","テンポ {tempo}"],
  zh:["速度调整","减慢","正常速度","加快","速度 {tempo}"],
  es:["Control de tempo","Más lento","Velocidad normal","Más rápido","Tempo {tempo}"],
  pt:["Controle de tempo","Mais lento","Velocidade normal","Mais rápido","Tempo {tempo}"],
  id:["Kontrol tempo","Lebih lambat","Kecepatan normal","Lebih cepat","Tempo {tempo}"],
  fr:["Contrôle du tempo","Plus lent","Vitesse normale","Plus rapide","Tempo {tempo}"]
};
const tempoKeys = ["tempoControl","tempoDown","normalTempo","tempoUp","tempoStatus"];
for (const locale of localeNames) tempoKeys.forEach((key, index) => { messages[locale][key] = tempoTranslations[locale][index]; });

const favoriteKeys = ["favorites","addFavorite","noFavorites","deleteFavorite","deleteFavoriteLabel","favoriteAdded","favoriteSaveFailed"];
const favoriteTranslations = {
  ko:["즐겨찾기","즐겨찾기","즐겨찾기한 곡이 없습니다","삭제","{title} 즐겨찾기 삭제","즐겨찾기에 추가했습니다.","즐겨찾기를 저장하지 못했습니다."],
  en:["Favorites","Favorite","No favorite songs","Delete","Remove {title} from favorites","Added to favorites.","Could not save favorites."],
  ja:["お気に入り","お気に入り","お気に入りの曲はありません","削除","{title}をお気に入りから削除","お気に入りに追加しました。","お気に入りを保存できませんでした。"],
  zh:["收藏","收藏","没有收藏歌曲","删除","从收藏中删除{title}","已添加到收藏。","无法保存收藏。"],
  es:["Favoritos","Favorito","No hay canciones favoritas","Eliminar","Eliminar {title} de favoritos","Añadida a favoritos.","No se pudieron guardar los favoritos."],
  pt:["Favoritos","Favoritar","Não há músicas favoritas","Excluir","Remover {title} dos favoritos","Adicionada aos favoritos.","Não foi possível salvar os favoritos."],
  id:["Favorit","Favorit","Belum ada lagu favorit","Hapus","Hapus {title} dari favorit","Ditambahkan ke favorit.","Favorit tidak dapat disimpan."],
  fr:["Favoris","Ajouter aux favoris","Aucun titre favori","Supprimer","Retirer {title} des favoris","Ajouté aux favoris.","Impossible d’enregistrer les favoris."]
};
for (const [language, values] of Object.entries(favoriteTranslations)) {
  favoriteKeys.forEach((key, index) => { messages[language][key] = values[index]; });
}

const qualityKeys = ["qualityMode","qualityOriginal","lowQualityMode","lowQualityHelp"];
const qualityTranslations = {
  ko:["화질 모드","원본","저화질 모드","영상 버퍼링이 발생하는 경우 사용해 주세요"],
  en:["Quality mode","Original","Low quality mode","Use this if the video keeps buffering"],
  ja:["画質モード","オリジナル","低画質モード","動画のバッファリングが発生する場合に使用してください"],
  zh:["画质模式","原始","低画质模式","视频频繁缓冲时请使用此功能"],
  es:["Modo de calidad","Original","Modo de baja calidad","Úsalo si el vídeo se detiene para cargar"],
  pt:["Modo de qualidade","Original","Modo de baixa qualidade","Use se o vídeo ficar parando para carregar"],
  id:["Mode kualitas","Asli","Mode kualitas rendah","Gunakan jika video sering mengalami buffering"],
  fr:["Mode de qualité","Original","Mode basse qualité","Utilisez ce mode si la vidéo se met souvent en mémoire tampon"]
};
for (const [language, values] of Object.entries(qualityTranslations)) {
  qualityKeys.forEach((key, index) => { messages[language][key] = values[index]; });
}

const requested = [...(navigator.languages || []), navigator.language || "en"];
export const locale = requested.map(value => value.toLowerCase().split("-")[0]).find(value => messages[value]) || "en";
document.documentElement.lang = locale;

export function t(key, values = {}) {
  let value = messages[locale][key] ?? messages.en[key] ?? key;
  for (const [name, replacement] of Object.entries(values)) value = value.replaceAll(`{${name}}`, replacement);
  return value;
}

export function applyTranslations(root = document) {
  root.querySelectorAll("[data-i18n]").forEach(element => { element.textContent = t(element.dataset.i18n); });
  root.querySelectorAll("[data-i18n-html]").forEach(element => { element.innerHTML = t(element.dataset.i18nHtml); });
  root.querySelectorAll("[data-i18n-placeholder]").forEach(element => { element.placeholder = t(element.dataset.i18nPlaceholder); });
  root.querySelectorAll("[data-i18n-aria-label]").forEach(element => { element.setAttribute("aria-label", t(element.dataset.i18nAriaLabel)); });
}
