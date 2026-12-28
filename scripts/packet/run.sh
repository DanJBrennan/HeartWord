#!/bin/bash
set -euo pipefail
umask 077
sha256sum -c inputs.txt
echo installing > phase
if [[ $1 == longcat ]]; then
  python3 -u getlc.py &
  pid=$!
  bash lcdeps.sh
  wait "$pid"
  source lcv/bin/activate
  echo rendering > phase
  python -u render.py
else
  mkdir model
  exec 3<links
  rm links
  python3 -u parts.py <&3 &
  pid=$!
  exec 3<&-
  mkdir ltx
  curl -fsSL --retry 2 https://codeload.github.com/Lightricks/LTX-2/tar.gz/d151147788a9284cca791edc6ce898007e727fe6 | tar xz -C ltx --strip-components=1
  python3 -m pip install --break-system-packages --no-cache-dir torch==2.10.0 torchvision==0.25.0 torchaudio==2.10.0 --extra-index-url https://download.pytorch.org/whl/cu128 einops tqdm openimageio "cloudpickle>=3.1" transformers==5.14.1 accelerate safetensors sentencepiece protobuf av imageio imageio-ffmpeg Pillow numpy scipy
  wait "$pid"
  export PYTHONPATH=$PWD/ltx/packages/ltx-core/src:$PWD/ltx/packages/ltx-pipelines/src
  echo rendering > phase
  python3 -u shots.py
fi
if [[ ! -f batch.json ]]; then sha256sum candidate.mp4 > candidate.sha; fi
