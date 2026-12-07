# 작은숲의 블로그

출산·육아, 생활가전·살림, 일상 기록을 남기는 개인 블로그입니다.
GitHub Pages + Jekyll로 돌아가고, 글은 마크다운 파일 하나로 쌓입니다.

- 주소: https://schan-89.github.io/
- 저장소: https://github.com/schan-89/schan-89.github.io

---

## 글 쓰는 법 (가장 자주 하는 일)

1. `_posts/` 폴더에 파일을 만듭니다. 파일 이름은 **`YYYY-MM-DD-영문슬러그.md`** 형식입니다.
   - 예: `_posts/2026-12-10-기저귀갈이대-한달-후기.md` → 주소는 `/2026/12/10/기저귀갈이대-한달-후기/`
   - 파일 이름을 영문으로 쓰면 주소도 영문이 되어 공유하기 편합니다. 예: `2026-12-10-diaper-changing-table-review.md`
2. 파일 맨 위에 머리말(front matter)을 적습니다.

```yaml
---
title: "기저귀갈이대 한 달 써 본 후기"
date: 2026-12-10 21:30:00 +0900
categories: [육아·출산]
tags: [기저귀갈이대, 육아용품, 후기]
description: 검색 결과와 공유 카드에 나오는 한두 문장 요약입니다.
---
```

3. 그 아래에 본문을 마크다운으로 씁니다.
   - 소제목: `## 제목`, `### 소제목`
   - 목록: `- 항목`
   - 굵게: `**강조**`
   - 링크: `[보이는 글](https://주소)`
   - 사진: `![사진 설명](/assets/img/사진파일명.jpg)`
   - 인용: `> 문장`
4. 올리기:

```bash
git add .
git commit -m "글: 기저귀갈이대 한 달 후기"
git push
```

푸시하면 GitHub Pages가 1~2분 안에 자동으로 다시 빌드합니다. 따로 배포 명령은 없습니다.

### 사진 넣기
- 사진은 `assets/img/` 에 넣습니다.
- 올리기 전에 긴 쪽 1,200~1,600px로 줄이고, JPEG 품질 80 정도로 압축합니다(장당 200~300KB 권장).
- 파일 이름은 영문·숫자·하이픈으로: `assets/img/diaper-table-01.jpg`
- 본문에는 `![기저귀갈이대 설치 모습](/assets/img/diaper-table-01.jpg)` 처럼 씁니다.
- 사진 아래 설명을 붙이려면:

```html
<figure>
  <img src="/assets/img/diaper-table-01.jpg" alt="기저귀갈이대 설치 모습">
  <figcaption>설치한 첫날 모습</figcaption>
</figure>
```

### 협찬·광고 글일 때
본문 맨 앞에 한 줄을 넣습니다.

```markdown
> 이 글은 ○○로부터 제품을 제공받아 작성했습니다. 대가의 유무와 관계없이 사용감은 그대로 적었습니다.
```

---

## 폴더 구조

| 경로 | 하는 일 |
| --- | --- |
| `_config.yml` | 블로그 이름, 주소, 광고·검색엔진 설정 |
| `_posts/` | 글 (마크다운) |
| `_layouts/` | 페이지 틀 (홈, 글, 일반 페이지, 카테고리) |
| `_includes/` | 머리글·바닥글·검색창·광고 자리·head 추가 코드 |
| `_data/categories.yml` | 카테고리 목록 |
| `assets/css/style.css` | 디자인 (라이트/다크, 모바일 대응) |
| `assets/js/main.js` | 테마 전환, 카테고리 필터, 검색 |
| `assets/img/` | 사진과 파비콘 |
| `about.md`, `privacy.md`, `contact.md` | 소개·개인정보처리방침·문의 |
| `category/` | 카테고리별 글 목록 페이지 |
| `categories/index.html`, `tags/index.html` | 카테고리·태그 모아 보기 |
| `search.json` | 검색용 글 목록 (자동 생성) |
| `robots.txt`, `ads.txt` | 검색 로봇 안내, 애드센스 인증 파일 |
| `sitemap.xml`, `feed.xml` | 자동 생성 (jekyll-sitemap, jekyll-feed) |

---

## 새 카테고리 만들기

1. `_data/categories.yml` 에 항목을 추가합니다.

```yaml
- name: 자동차·이동
  slug: car
  emoji: "🚗"
  description: 차와 이동에 관한 기록
```

2. `category/car.md` 파일을 같은 형식으로 만듭니다.

```yaml
---
layout: category
title: 자동차·이동
category_name: 자동차·이동
description: 차와 이동에 관한 기록
permalink: /category/car/
---
```

3. 글의 `categories` 값에 새 이름을 그대로 적으면 홈·카테고리·태그에 자동으로 나타납니다.

---

## 커스텀 도메인 연결 (나중에)

1. 저장소 루트에 `CNAME` 파일을 만들고 도메인만 한 줄 적습니다.

```
blog.example.com
```

2. `_config.yml` 의 `url` 을 새 주소로 바꿉니다.

```yaml
url: "https://blog.example.com"
```

3. 도메인 관리 사이트(DNS)에서 `CNAME` 레코드를 `schan-89.github.io` 로 지정합니다.
4. GitHub 저장소 → Settings → Pages 에서 Custom domain을 입력하고 Enforce HTTPS를 켭니다.

`baseurl` 은 비워 둡니다. 그래서 글 주소와 내부 링크는 그대로 동작합니다.

---

## 구글 애드센스 붙이기

1. _config.yml 의 `adsense.client` 에 게시자 ID를 넣습니다.

```yaml
adsense:
  client: "ca-pub-1234567890123456"
  slot_article: "1234567890"
```

2. `ads.txt` 의 주석을 풀고 게시자 ID를 적습니다.

```
google.com, pub-1234567890123456, DIRECT, f08c47fec0942fa0
```

3. 광고 스크립트는 `_includes/head-custom.html` 이 자동으로 `<head>` 에 넣고, 본문 하단 광고는 `_includes/ad-slot.html` 이 그립니다. 값이 비어 있으면 아무것도 나오지 않습니다.
4. 애드센스는 `개인정보처리방침`(privacy.md) 페이지와 `about`, `contact` 페이지가 있어야 심사에 유리합니다. 이미 준비되어 있습니다.

---

## 검색엔진 등록

- **구글 서치콘솔**: `_config.yml` 에서 `# webmaster_verifications:` 두 줄의 주석을 풀고 `google:` 에 인증 코드를 넣습니다. 사이트맵 `https://schan-89.github.io/sitemap.xml` 을 제출합니다.
- **네이버 서치어드바이저**: `naver_site_verification` 에 인증 코드를 넣고 사이트맵을 제출합니다.
- `robots.txt` 는 사이트맵 주소를 자동으로 가리킵니다.

---

## 로컬에서 미리 보기 (선택)

Ruby가 설치되어 있다면:

```bash
bundle install
bundle exec jekyll serve
```

브라우저에서 http://127.0.0.1:4000 을 엽니다. GitHub에 올리지 않고도 모양을 확인할 수 있습니다.

---

## 문제가 생기면

- **글이 안 보임**: 파일 이름이 `_posts/YYYY-MM-DD-이름.md` 형식인지, 머리말의 `date`가 미래 시간이 아닌지 확인합니다.
- **빌드 실패**: 저장소 → Actions 또는 Settings → Pages 의 빌드 기록에 오류 파일과 줄 번호가 나옵니다. 대개 머리말 YAML의 따옴표·들여쓰기 문제입니다.
- **이미지가 깨짐**: 경로가 `/assets/img/파일명` 인지, 대소문자가 정확한지 확인합니다.
