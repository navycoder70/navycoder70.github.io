import torch
from huggingface_hub import snapshot_download
from transformers import AutoTokenizer, AutoModelForCausalLM
from peft import PeftModel

base = snapshot_download("Qwen/Qwen3-1.7B",
    revision="70d244cc86ccca08cf5af4e1e306ecf908b1ad5e")
adapter = snapshot_download("mehmetozlu/pusula-coder-v0.2",
    revision="0491baf42032a9c016538c895a57355527f9b278")

device = "cuda" if torch.cuda.is_available() else "cpu"
dtype = torch.float32 if device == "cpu" else (
    torch.bfloat16 if torch.cuda.is_bf16_supported() else torch.float16)
tokenizer = AutoTokenizer.from_pretrained(base)
model = AutoModelForCausalLM.from_pretrained(
    base, dtype=dtype, device_map={"": device})
model = PeftModel.from_pretrained(model, adapter).eval()

def ask(question):
    inputs = tokenizer.apply_chat_template(
        [{"role": "user", "content": question}],
        enable_thinking=False, add_generation_prompt=True,
        return_dict=True, return_tensors="pt").to(device)
    with torch.inference_mode():
        result = model.generate(**inputs, max_new_tokens=200,
            do_sample=False, pad_token_id=tokenizer.pad_token_id)
    return tokenizer.decode(result[0, inputs.input_ids.shape[1]:],
                            skip_special_tokens=True)

print(ask("Write a Python function that sums the even integers in a list. Return only code."))
