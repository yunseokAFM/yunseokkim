# AMI Lab homepage

성균관대학교 신소재공학부 **AI-Integrated Materials Imaging Laboratory (AMI Lab)**,
The Yunseok Kim Group 홈페이지입니다. Jekyll로 만든 정적 사이트이며 GitHub Pages에서 그대로 빌드됩니다.

## 내용 수정

| 고칠 것 | 위치 |
|---|---|
| News, Gallery, Publication | `_news/`, `_gallery/`, `_publications/` (항목 하나에 파일 하나) |
| Members, Alumni, Visitors, URP | `_data/*.yml` |
| Professor, Research, Facilities, Contact | 각 `.html` 파일 |
| 색상, 글꼴, 레이아웃 | `assets/css/style.css`, `_layouts/default.html` |
| 사진 | `assets/img/` (새로 올리는 사진은 `assets/img/uploads/`) |

[Pages CMS](https://app.pagescms.org)에 GitHub 계정으로 로그인하면 News, Gallery, Publication, Members를
웹 화면의 입력 폼으로 고칠 수 있습니다. 폼 구성은 `.pages.yml`에 있습니다.

## 내 PC에서 미리 보기

```
pip install python-liquid pyyaml beautifulsoup4
python cms-tools/build_local.py .
```

`_site/index.html`을 열어 확인합니다.
