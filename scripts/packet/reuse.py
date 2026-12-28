"""Keep the pinned LongCat model resident as in the Colab batch worker."""

import textwrap


def enable_reuse(path):
    code = path.read_text()
    start = code.index("    os.makedirs(output_dir, exist_ok=True)")
    end = code.index("def _parse_args", start)
    result = (
        code[:start]
        + """    def run_one(input_data, num_segments):
        prompt = input_data['prompt']
        raw_speech_path = input_data['cond_audio']['person1']
"""
        + textwrap.indent(code[start:end], "    ")
        + "\n    return run_one\n\n"
        + code[end:]
    )
    compile(result, str(path), "exec")
    path.write_text(result)
