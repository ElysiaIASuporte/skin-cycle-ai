/**
 * Helper para captura de fotos usando câmera do dispositivo
 */

export interface CameraPhoto {
  blob: Blob;
  dataUrl: string;
}

/**
 * Capturar foto da câmera
 */
export async function capturePhoto(): Promise<CameraPhoto | null> {
  try {
    // Verificar se o navegador suporta getUserMedia
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      throw new Error('Câmera não suportada neste navegador');
    }

    // Solicitar acesso à câmera com tratamento de erro melhorado
    let stream: MediaStream;
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'user', // Câmera frontal
          width: { ideal: 1280 },
          height: { ideal: 720 }
        }
      });
    } catch (permissionError) {
      // Erro de permissão específico
      if (permissionError instanceof Error) {
        if (permissionError.name === 'NotAllowedError' || permissionError.name === 'PermissionDeniedError') {
          alert('❌ Permissão de câmera negada.\n\nPara usar este recurso:\n1. Clique no ícone de câmera na barra de endereço\n2. Permita o acesso à câmera\n3. Recarregue a página');
          return null;
        } else if (permissionError.name === 'NotFoundError') {
          alert('❌ Nenhuma câmera encontrada no dispositivo.');
          return null;
        }
      }
      throw permissionError;
    }

    // Criar elemento de vídeo temporário
    const video = document.createElement('video');
    video.srcObject = stream;
    video.autoplay = true;
    video.playsInline = true;

    // Aguardar vídeo carregar
    await new Promise((resolve) => {
      video.onloadedmetadata = resolve;
    });

    // Aguardar um frame estar pronto
    await video.play();

    // Criar canvas para captura
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Não foi possível criar contexto do canvas');

    // Desenhar frame atual do vídeo no canvas
    ctx.drawImage(video, 0, 0);

    // Parar stream
    stream.getTracks().forEach(track => track.stop());

    // Converter para blob
    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((b) => {
        if (b) resolve(b);
        else reject(new Error('Falha ao criar blob'));
      }, 'image/jpeg', 0.9);
    });

    const dataUrl = canvas.toDataURL('image/jpeg', 0.9);

    return { blob, dataUrl };
  } catch (error) {
    console.error('Erro ao capturar foto:', error);
    
    // Mensagem de erro amigável
    if (error instanceof Error) {
      if (error.name === 'NotAllowedError') {
        alert('❌ Você precisa permitir o acesso à câmera para usar este recurso.');
      } else if (error.name === 'NotFoundError') {
        alert('❌ Nenhuma câmera foi encontrada no seu dispositivo.');
      } else if (error.name === 'NotReadableError') {
        alert('❌ A câmera está sendo usada por outro aplicativo.');
      } else {
        alert('❌ Erro ao acessar a câmera. Tente novamente.');
      }
    }
    
    return null;
  }
}

/**
 * Upload de foto para Supabase Storage
 */
export async function uploadPhotoToSupabase(
  blob: Blob,
  userId: string,
  supabase: any
): Promise<string | null> {
  try {
    const fileName = `${userId}/${Date.now()}.jpg`;
    
    const { data, error } = await supabase.storage
      .from('skin-analysis')
      .upload(fileName, blob, {
        contentType: 'image/jpeg',
        upsert: false
      });

    if (error) throw error;

    // Obter URL pública
    const { data: urlData } = supabase.storage
      .from('skin-analysis')
      .getPublicUrl(fileName);

    return urlData.publicUrl;
  } catch (error) {
    console.error('Erro ao fazer upload:', error);
    return null;
  }
}

/**
 * Verificar se navegador suporta câmera
 */
export function isCameraSupported(): boolean {
  return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
}
