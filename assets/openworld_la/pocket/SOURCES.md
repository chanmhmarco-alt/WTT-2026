# Free City offline pack

- Hugging Face SmolLM2-135M-Instruct, Q4_K_M by bartowski. Apache 2.0 (APACHE.txt).
  https://huggingface.co/HuggingFaceTB/SmolLM2-135M-Instruct
  https://huggingface.co/bartowski/SmolLM2-135M-Instruct-GGUF/blob/main/SmolLM2-135M-Instruct-Q4_K_M.gguf
  Split into five raw pieces of at most 22,000,000 bytes for hosting. Concatenation restores the original GGUF, SHA256 2e8040ceae7815abe0dcb3540b9995eaa1fa0d2ca9e797d0a635ae4433c68c2d.
- @wllama/wllama 2.4.0, MIT (WLLAMA.txt). Original npm esm/index.min.js and esm/single-thread/wllama.wasm. Based on llama.cpp (LLAMA.txt).
- Nerdamer 1.1.13, MIT (NERDAMER.txt). Original npm all.min.js saved as algebra.js.

This small English instruction model generates approximate answers. It is independent of the three cloud services named in the phone and cannot access their accounts or the web. No model weights or prompts are sent to external inference services. The city, history and maths tools can run without loading model weights.
