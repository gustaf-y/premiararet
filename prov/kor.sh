#!/bin/bash
# Kräver: pip install playwright. Sätt CHROME om Playwright inte har en egen webbläsare.
set -eo pipefail
python3 prov/lista.py; python3 prov/en_mobil.py | tail -1
node prov/srv.cjs & P=$!; trap "kill $P" EXIT; sleep 1
cd "$(mktemp -d)"; R="$OLDPWD/prov"
python3 "$R/gammaltv.py"; python3 "$R/turen.py"; python3 "$R/svep.py"; python3 "$R/proffs.py"; python3 "$R/duell.py"; python3 "$R/facit.py"; python3 "$R/rader.py"; python3 "$R/soffan.py"; python3 "$R/lagmobiler.py"; python3 "$R/krock.py"; python3 "$R/fel.py" | tail -1; python3 "$R/varv2.py"; python3 "$R/klipp.py"; python3 "$R/fria.py"; python3 "$R/ljud.py"; python3 "$R/vila.py"; python3 "$R/tv2.py" 1 | tail -1; python3 "$R/tv2.py" 2 tio | tail -1
