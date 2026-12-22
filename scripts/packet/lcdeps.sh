set -euo pipefail
mkdir -p lc
curl -fsSL --retry 2 https://codeload.github.com/meituan-longcat/LongCat-Video/tar.gz/58eb336edc5c8c63389838727e40b8c18434e54e | tar xz -C lc --strip-components=1
sed -i 's/global_seed = 42/global_seed = 71/' lc/run_demo_avatar_single_audio_to_video.py
grep -q "global_seed = 71" lc/run_demo_avatar_single_audio_to_video.py
python3 -m pip install --break-system-packages --user uv
export PATH=$HOME/.local/bin:$PATH
uv venv --python /usr/bin/python3 lcv
source lcv/bin/activate
uv pip install --no-cache torch==2.8.0 torchvision==0.23.0 torchaudio==2.8.0 --index-url https://download.pytorch.org/whl/cu128
uv pip install --no-cache numpy==1.26.4 transformers==4.41.0 diffusers==0.35.1 huggingface-hub==0.35.3 accelerate==1.10.1 einops==0.8.0 ftfy psutil av==12.0.0 opencv-python==4.9.0.80 imageio imageio-ffmpeg librosa==0.11.0 audio-separator==0.30.2 pyloudnorm onnx==1.18.0 onnxruntime==1.20.1 loguru sentencepiece 'protobuf<6' 'setuptools<81' torch==2.8.0 torchaudio==2.8.0 torchvision==0.23.0
uv pip install --no-cache --no-deps 'https://github.com/Dao-AILab/flash-attention/releases/download/v2.8.3.post2/flash_attn-2.8.3.post2%2Bcu12torch2.8cxx11abiTRUE-cp312-cp312-linux_x86_64.whl'
if ! command -v ffmpeg; then ln -s "$(python -c 'import imageio_ffmpeg;print(imageio_ffmpeg.get_ffmpeg_exe())')" "$PWD/lcv/bin/ffmpeg"; fi
echo DONE
