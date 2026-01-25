# Как запушить код в GitHub

## Вариант 1: Через GitHub CLI (рекомендуется)

```bash
# Установить gh CLI
curl -fsSL https://cli.github.com/packages/githubcli-archive-keyring.gpg | sudo dd of=/usr/share/keyrings/githubcli-archive-keyring.gpg
echo "deb [arch=$(dpkg --print-architecture) signed-by=/usr/share/keyrings/githubcli-archive-keyring.gpg] https://cli.github.com/packages stable main" | sudo tee /etc/apt/sources.list.d/github-cli.list > /dev/null
sudo apt update
sudo apt install gh

# Авторизоваться
gh auth login

# Запушить
git push -u origin main
```

## Вариант 2: С Personal Access Token

1. Создать токен: https://github.com/settings/tokens/new
   - Права: `repo` (полный доступ к репозиториям)

2. Запушить с токеном:
```bash
git remote set-url origin https://YOUR_TOKEN@github.com/chemp1/openclone.git
git push -u origin main
```

## Вариант 3: Через SSH

1. Создать SSH ключ:
```bash
ssh-keygen -t ed25519 -C "your_email@example.com"
```

2. Добавить в GitHub: https://github.com/settings/keys

3. Изменить remote:
```bash
git remote set-url origin git@github.com:chemp1/openclone.git
git push -u origin main
```

## Текущий статус

Репозиторий инициализирован, все файлы закоммичены:
- ✅ Секреты в .gitignore
- ✅ .env.example создан
- ✅ README с инструкциями
- ✅ 82 файла в коммите

Осталось только запушить!
