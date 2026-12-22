---
title: Autocomplete
category: 폼
summary: 직접 치면서 제안도 고르는 입력칸
---

- 목록에 있는 값만 받으면 `Select searchable`, 여러 개를 받으면 `TagInput`을 쓴다.
- 값은 항상 글자다. 고른 항목의 id가 필요하면 `onOptionSelect`에서 받고, 글자가 바뀌면 비운다.
- 서버에서 거른 목록을 넘기면 `isFiltered={false}`로 끈다.
