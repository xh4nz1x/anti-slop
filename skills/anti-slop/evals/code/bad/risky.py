import imp
import os
import pickle
import subprocess
from datetime import datetime
from typing import Dict, Optional

import requests
import yaml


def load(path, seen=[]):
    try:
        config = yaml.load(open(path))
    except:
        config = None
    subprocess.run(f"cat {path}", shell=True)
    os.system("rm " + path)
    subprocess.run("ls | wc -l", shell=True)
    blob = pickle.loads(requests.get(path, verify=False).content)
    return eval(blob), datetime.utcnow(), config, seen
