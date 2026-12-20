#!/usr/bin/env bash
set -euo pipefail
mkdir -p model
digest=061b54daade076b5d3362dac252678d17da8c68f07560be70818cace6590cb1a
if [[ ! -f model/qwen.gguf ]] || ! echo "$digest  model/qwen.gguf" | sha256sum --check --status; then
  curl --fail --silent --show-error --location --retry 2 --max-time 700 https://huggingface.co/Qwen/Qwen3-1.7B-GGUF/resolve/90862c4b9d2787eaed51d12237eafdfe7c5f6077/Qwen3-1.7B-Q8_0.gguf -o model/download.gguf
  echo "$digest  model/download.gguf" | sha256sum --check
  mv model/download.gguf model/qwen.gguf
fi
