# Optional H3 Base Models

Settings > Video Engine > Optional Base Models.

Singularity Pruned INT8 is an experimental base model, not a character LoRA.
The download is 20,967,647,456 bytes (about 21 GB). The default installation does not download it.
The **Download** button installs the file only; it does not change the current model selection.
The file's SHA-256 is verified after download. An incomplete `.part` file is not offered for model selection.
If the connection drops, the download can resume from the same partial file.
If the same Civitai/Hugging Face release is already installed under another recognized filename, it is not downloaded again.

After installation, the H3 Singularity control at the top selects both the FL2VA and REF2VA models.
**Restore Defaults** switches back to the Studio models without deleting the downloaded file.

Kaynak: https://civitai.com/models/2917208/minimax-h3singularity
Publisher: https://huggingface.co/WarmBloodAban/Minimax-h3_Singularity
SHA256: 412a7b126595a958964193f3b42513d7cf2df4196ef04223a0f05e3622949cce

Local comparison: `singularity-comparison.json`. The first test was a short 480p / 10-step comparison; do not generalize it to full-quality output.

## Engine selection
The MiniMax H3 / H3 Singularity selector at the top of Settings changes both the FL2VA and REF2VA base models. New Scene and Director jobs save this selection; jobs already in the queue keep their own model selections. CLIP and VAE selections are preserved. An installed Singularity model is not downloaded again. If different base models are selected in Advanced settings, the engine is shown as **Custom Models**.
