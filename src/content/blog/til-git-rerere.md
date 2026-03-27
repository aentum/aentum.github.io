---
title: "TIL: git rerere saves you from re-resolving the same merge conflicts"
description: "git rerere (reuse recorded resolution) remembers how you resolved a conflict and applies it automatically next time."
pubDate: 2026-03-20
tags: ["til", "git"]
---

`git rerere` stands for "reuse recorded resolution." Enable it once, and Git remembers how you resolved a conflict and applies that resolution automatically when it sees the same conflict again.

```bash
git config --global rerere.enabled true
```

Especially useful when rebasing long-running feature branches repeatedly.
