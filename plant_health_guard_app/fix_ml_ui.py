p = "src/components/LeafDiseaseDetector.tsx"
s = open(p, "r", encoding="utf-8").read()
marker = "      if ^(imgToUse^) {"
end_marker = "        } catch ^(mlErr^) {\n          console.warn^('Local Keras API unavailable, using fallback scanner:', mlErr^);\n        }\n      }"
i1 = s.find(marker)
i2 = s.find(end_marker, i1)
assert i1 != -1 and i2 != -1, "ML block not found"
i2 += len(end_marker)
new_block = """      if ^(imgToUse^) {
        try {
          const blob = await (await fetch(imgToUse)).blob();
          const hintText = `${cropToUse} ${nameToUse} ${symptomToUse}`.toLowerCase();
          const fvKeywords = ['apple','banana','bellpepper','bell pepper','carrot','cucumber','grape','guava','jujube','mango','orange','pomegranate','potato','strawberry','tomato','rotten','fruit','vegetable'];
          const matchesFvHint = fvKeywords.some((k) => hintText.includes(k));
          const isFv = (partToUse === 'fruit' || partToUse === 'vegetable') ? true : (partToUse === 'auto' && matchesFvHint);
          const mlMode = isFv ? 'fruit_veg' : 'leaf';
          const mlRes = await predictWithKerasModel(blob, mlMode);
          if (mlRes && mlRes.top_prediction && mlRes.top_prediction.label) {
            const rawLabel = String(mlRes.top_prediction.label);
            const conf = Number(mlRes.top_prediction.confidence);
            const safeConf = Number.isNaN(conf) ? 0 : conf;
