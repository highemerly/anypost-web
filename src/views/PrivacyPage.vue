<!--
  プライバシーポリシー（日本語が原文、下に英語版）。

  アクセスログ・CDN・表示速度の計測・保存期間など、同じ管理者のサービスに共通する取扱いは
  共通プライバシーポリシー（https://highemerly.net/privacy.html）に書き、ここには AnyPost 自身が
  扱う情報だけを書く（「共通基盤における情報の取扱い」の節で共通ポリシーへ案内する）。
  節の並びと言葉づかいは、同じ形に揃えた別サービス（dominion の web/help/privacy.html）と揃えてある。
  日本語版を直したら英語版も直すこと。

  Tailwind の typography プラグインは入っていない（prose は効かない）ので、見出し・リスト・表の
  見た目はクラスで当てる。

  ブラウザ内の保存領域（localStorage）のキーと Cookie は名前を全部載せる。足したら手で載せること。
-->
<template>
  <div class="max-w-4xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
    <article class="max-w-none text-body leading-relaxed [overflow-wrap:anywhere]">
      <h1 class="text-3xl font-bold text-foreground mb-6">
        {{ $t('privacy.title') }}
      </h1>

      <p class="text-sm text-subtle mb-4">
        最終更新日: 2026年12月6日
      </p>

      <div class="bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900 rounded-lg p-4 mb-8">
        <p class="text-blue-800 dark:text-blue-200 font-medium">
          <span class="font-semibold">English follows below</span> / このプライバシーポリシーの英語版は下部に記載しています。<br>
          ただし、原文は日本語版であり、英語版と齟齬がある場合は日本語版が優先されます。また、本ポリシーは日本の法律に基づいて解釈されます。
        </p>
      </div>

      <p>
        AnyPost（以下「本サービス」）は、個人情報保護法をはじめとする関連法令を遵守し、本サービスを利用する全ての方（以下「ユーザー」）の個人情報を適切に取り扱います。そのために、以下のとおりプライバシーポリシーを定めます。本サービスの運営者を以下「管理者」といいます。
      </p>

      <h2 class="text-2xl font-semibold text-foreground mt-8 mb-4">
        個人情報とは
      </h2>
      <p class="mb-3">
        本ポリシーにおける「個人情報」とは、個人情報保護法第2条第1項に定める個人情報を指します。例えば、氏名・メールアドレスなど、特定の個人を識別できる情報を指します。
      </p>
      <p>
        このほか、IPアドレスやブラウザに関する情報（User-Agent など）のように、それだけでは特定の個人を識別できない情報も、本ポリシーでは個人情報と同様に取り扱います。
      </p>

      <h2 class="text-2xl font-semibold text-foreground mt-8 mb-4">
        収集する個人情報、その収集方法と利用目的
      </h2>
      <p>
        本サービスにはアカウント登録・ログインの機能がなく、投稿先のサービスのアカウント情報・認証情報・投稿履歴や、投稿内容は収集しません。HTTPアクセスによって収集する情報などは、「共通基盤における情報の取扱い」のとおりです。本サービス自身は、以下の情報を収集します。
      </p>

      <h3 class="text-xl font-medium text-foreground mt-6 mb-3">
        ユーザーに入力していただく情報
      </h3>
      <p class="mb-2">
        <span class="font-semibold">利用目的:</span> 投稿先サーバーの種類（Mastodon・Misskey など）の判定による、本サービスの提供
      </p>
      <p class="mb-3">
        <span class="font-semibold">収集する情報:</span> 投稿先サーバー名
      </p>
      <p class="mb-3">
        本サービスは、判定のために投稿先サーバーへ問い合わせ、その結果（サーバーの種類・バージョン・ユーザー数など、サーバーそのものの情報）を保存し、古くなったら更新します。この結果は、問い合わせたユーザーとは紐付けずに保存します。ただし、投稿先サーバー名はリクエスト先URLの一部として送信されるため、HTTPアクセスのログには、IPアドレスなどと一緒に記録されます。
      </p>
      <p>
        なお、共有画面を、投稿するテキスト・URL・ハッシュタグなどを含むURL（例: 他のサイトの共有ボタンから開くURL）で開いた場合、それらはリクエスト先URLの一部として記録されます。このURLはHTTPアクセスによって収集される情報であるため、「共通基盤における情報の取扱い」に記載のとおり取り扱います。
      </p>

      <h2 class="text-2xl font-semibold text-foreground mt-8 mb-4">
        Cookieとブラウザ内の保存領域の使用
      </h2>
      <p class="mb-3">
        本サービスは、以下の情報をブラウザ内の保存領域（localStorage）に保存します。これらは保存されているだけでは本サービスのサーバーへ送信されません。
      </p>
      <div class="overflow-x-auto mb-4">
        <table class="min-w-full text-sm border border-border">
          <caption class="sr-only">
            本サービスがブラウザ内の保存領域に保存する情報の一覧
          </caption>
          <thead class="bg-muted">
            <tr>
              <th class="border border-border px-3 py-2 text-left">
                名前
              </th>
              <th class="border border-border px-3 py-2 text-left">
                目的
              </th>
              <th class="border border-border px-3 py-2 text-left">
                保存する条件
              </th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td class="border border-border px-3 py-2">
                locale
              </td>
              <td class="border border-border px-3 py-2">
                表示言語の設定を記憶するため
              </td>
              <td class="border border-border px-3 py-2">
                言語を切り替えたとき
              </td>
            </tr>
            <tr>
              <td class="border border-border px-3 py-2">
                lastUsedServer
              </td>
              <td class="border border-border px-3 py-2">
                前回使用した投稿先サーバー名を記憶し、入力を省略できるようにするため
              </td>
              <td class="border border-border px-3 py-2">
                投稿の操作をしたとき
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <p>
        記憶した投稿先サーバー名は、共有画面の「過去使ったサーバーの記録を削除する」からいつでも削除できます。本サービスはCookieを使用しません。
      </p>

      <h2 class="text-2xl font-semibold text-foreground mt-8 mb-4">
        外部サービスへの情報提供
      </h2>

      <h3 class="text-xl font-medium text-foreground mt-6 mb-3">
        投稿先のサービス（Mastodon・Misskey などのサーバー、X・Bluesky などのサービス）
      </h3>
      <p>
        ユーザーが投稿の操作をした際、ユーザーのブラウザは、入力したテキスト・URL・ハッシュタグ・公開範囲を含む、投稿先のサービスの共有画面を開きます。投稿先のサービスでの取り扱いは、各サービスのプライバシーポリシーをご参照ください。また、投稿先サーバーの種類を判定する際、本サービスのサーバーから投稿先サーバーへ問い合わせますが、この問い合わせにユーザーの情報は含めません。
      </p>

      <h2 class="text-2xl font-semibold text-foreground mt-8 mb-4">
        共通基盤における情報の取扱い
      </h2>
      <p>
        本サービスは、管理者が管理する共通基盤（クラウドサービスから調達したサーバー、コンテンツ配信ネットワーク、表示速度計測の仕組みなどを含みます）を利用して提供しています。共通基盤では、アクセスログを含む個人情報を取り扱います。その取扱いは「<a
          href="https://highemerly.net/privacy.html"
          target="_blank"
          rel="noopener noreferrer"
          class="text-link hover:text-link-hover underline"
        >共通プライバシーポリシー</a>」に従います。
      </p>

      <h2 class="text-2xl font-semibold text-foreground mt-8 mb-4">
        第三者への提供
      </h2>
      <p class="mb-3">
        ユーザーの同意なく第三者に個人情報を提供することはありません。ただし以下の場合を除きます。
      </p>
      <ul class="list-disc list-inside mb-4 space-y-2 ml-4">
        <li>人の生命・身体・財産の保護のために必要で、本人の同意を得ることが困難なとき</li>
        <li>公衆衛生・児童の健全育成のために必要で、本人の同意を得ることが困難なとき</li>
        <li>国の機関もしくは地方公共団体またはその委託を受けた者が法令の定める事務を遂行するため協力が必要な場合であって、本人の同意を得ることにより当該事務の遂行に支障を及ぼすおそれがあるとき</li>
        <li>個人情報保護法その他の法令で認められるとき</li>
      </ul>

      <h2 class="text-2xl font-semibold text-foreground mt-8 mb-4">
        プライバシー保護、セキュリティ対策
      </h2>
      <p class="mb-3">
        本サービスの管理者は、取り扱う個人情報の漏えい・滅失・毀損を防止し、安全に管理するため、必要かつ適切な安全管理措置を講じるものとします。以下はその一例です。
      </p>
      <ul class="list-disc list-inside mb-4 space-y-2 ml-4">
        <li>投稿内容は、ユーザーのブラウザから投稿先のサービスへ直接送られるようにし、本サービスのサーバーを経由させません</li>
        <li>ページの表示に用いるフォント・画像・スクリプトは全て本サービスのサーバーから配信し、外部のサービスから読み込みません</li>
        <li>前回使用した投稿先サーバー名は、ユーザーのブラウザ内にのみ保存します</li>
      </ul>

      <h2 class="text-2xl font-semibold text-foreground mt-8 mb-4">
        ユーザーの権利
      </h2>
      <p>
        本サービス自身が保有する個人情報はありません。共通基盤で取り扱う情報についての開示・訂正・削除などの権利は、「<a
          href="https://highemerly.net/privacy.html"
          target="_blank"
          rel="noopener noreferrer"
          class="text-link hover:text-link-hover underline"
        >共通プライバシーポリシー</a>」をご覧ください。
      </p>

      <h2 class="text-2xl font-semibold text-foreground mt-8 mb-4">
        プライバシーポリシーの変更
      </h2>
      <p>
        本ポリシーは変更されることがあります。重要な変更がある場合は、事前にサービス上でお知らせします。
      </p>

      <h2 class="text-2xl font-semibold text-foreground mt-8 mb-4">
        お問い合わせ
      </h2>
      <p>
        ユーザーの権利の行使、プライバシーに関する苦情やお問い合わせは、<a
          href="https://highemerly.net/contact.html"
          target="_blank"
          rel="noopener noreferrer"
          class="text-link hover:text-link-hover underline"
        >こちら</a>からご連絡ください。
      </p>

      <!-- English Version -->
      <div class="mt-16 pt-8 border-t border-input">
        <h1 class="text-3xl font-bold text-foreground mb-6">
          Privacy Policy (English)
        </h1>

        <p class="text-sm text-subtle mb-8">
          Last updated: December 6, 2026
        </p>

        <div class="bg-yellow-50 dark:bg-yellow-950/40 border border-yellow-200 dark:border-yellow-900 rounded-lg p-4 mb-8">
          <p class="text-yellow-800 dark:text-yellow-200 font-medium">
            <span class="font-semibold">Notice:</span> This English version is provided for convenience only. The original Japanese version takes precedence in case of any discrepancies. This policy is governed by Japanese law.
          </p>
        </div>

        <p>
          AnyPost ("this Service") complies with the Act on the Protection of Personal Information and other applicable laws, and appropriately handles the personal information of everyone who uses this Service ("Users"). To that end, we set out this privacy policy as follows. The operator of this Service is referred to as "the Administrator".
        </p>

        <h2 class="text-2xl font-semibold text-foreground mt-8 mb-4">
          What is personal information
        </h2>
        <p class="mb-3">
          In this policy, "personal information" means personal information as defined in Article 2(1) of the Act on the Protection of Personal Information: for example, information that can identify a specific individual, such as a name or an email address.
        </p>
        <p>
          In addition, this policy treats information that cannot identify a specific individual on its own, such as an IP address or browser information (User-Agent and so on), in the same way as personal information.
        </p>

        <h2 class="text-2xl font-semibold text-foreground mt-8 mb-4">
          Personal information we collect, how we collect it, and why
        </h2>
        <p>
          This Service has no account registration or login, and does not collect your account information, credentials or posting history on the destination service, or the content of your posts. Information collected through HTTP access and so on is described in "Handling of information in the Common Infrastructure". This Service itself collects the following information.
        </p>

        <h3 class="text-xl font-medium text-foreground mt-6 mb-3">
          Information you enter
        </h3>
        <p class="mb-2">
          <span class="font-semibold">Purposes:</span> providing this Service by determining the type of the destination server (Mastodon, Misskey, etc.)
        </p>
        <p class="mb-3">
          <span class="font-semibold">Information collected:</span> the destination server name
        </p>
        <p class="mb-3">
          To determine the type, this Service queries the destination server, stores the result (information about the server itself, such as its type, version and number of users), and updates it when it becomes outdated. The result is stored without being linked to the User who asked. However, because the destination server name is sent as part of the requested URL, it is recorded in the HTTP access log together with the IP address and other information.
        </p>
        <p>
          If you open the share screen with a URL that contains the text, URL, hashtags, etc. to post (for example, a URL opened from a share button on another site), they are recorded as part of the requested URL. Because this URL is information collected through HTTP access, it is handled as described in "Handling of information in the Common Infrastructure".
        </p>

        <h2 class="text-2xl font-semibold text-foreground mt-8 mb-4">
          Use of cookies and browser storage
        </h2>
        <p class="mb-3">
          This Service stores the following in your browser's storage (localStorage). Merely being stored, they are not sent to this Service's server.
        </p>
        <div class="overflow-x-auto mb-4">
          <table class="min-w-full text-sm border border-border">
            <caption class="sr-only">
              Data this Service stores in your browser's storage
            </caption>
            <thead class="bg-muted">
              <tr>
                <th class="border border-border px-3 py-2 text-left">
                  Name
                </th>
                <th class="border border-border px-3 py-2 text-left">
                  Purpose
                </th>
                <th class="border border-border px-3 py-2 text-left">
                  When stored
                </th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td class="border border-border px-3 py-2">
                  locale
                </td>
                <td class="border border-border px-3 py-2">
                  To remember your display language
                </td>
                <td class="border border-border px-3 py-2">
                  When you switch the language
                </td>
              </tr>
              <tr>
                <td class="border border-border px-3 py-2">
                  lastUsedServer
                </td>
                <td class="border border-border px-3 py-2">
                  To remember the destination server you used last, so you can skip typing it
                </td>
                <td class="border border-border px-3 py-2">
                  When you post
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          You can delete the remembered destination server at any time with "Clear server history" on the share screen. This Service does not use cookies.
        </p>

        <h2 class="text-2xl font-semibold text-foreground mt-8 mb-4">
          Information provided to external services
        </h2>

        <h3 class="text-xl font-medium text-foreground mt-6 mb-3">
          Destination services (servers such as Mastodon and Misskey, and services such as X and Bluesky)
        </h3>
        <p>
          When you post, your browser opens the destination service's share screen with the text, URL, hashtags and visibility you entered. Please refer to each service's privacy policy for how it handles them. When determining the type of the destination server, this Service's server queries the destination server, but the query contains no information about you.
        </p>

        <h2 class="text-2xl font-semibold text-foreground mt-8 mb-4">
          Handling of information in the Common Infrastructure
        </h2>
        <p>
          This Service is provided using a common infrastructure managed by the Administrator, including servers procured from cloud services, a content delivery network and a page-speed measurement system ("the Common Infrastructure"). The Common Infrastructure handles personal information, including access logs, in accordance with the <a
            href="https://highemerly.net/privacy.html"
            target="_blank"
            rel="noopener noreferrer"
            class="text-link hover:text-link-hover underline"
          >Common Privacy Policy</a>.
        </p>

        <h2 class="text-2xl font-semibold text-foreground mt-8 mb-4">
          Disclosure to third parties
        </h2>
        <p class="mb-3">
          We do not provide personal information to third parties without the User's consent, except:
        </p>
        <ul class="list-disc list-inside mb-4 space-y-2 ml-4">
          <li>when it is necessary to protect a person's life, body or property and it is difficult to obtain the person's consent</li>
          <li>when it is necessary for public health or the sound development of children and it is difficult to obtain the person's consent</li>
          <li>when cooperation is needed for a national or local government body, or a party entrusted by one, to carry out duties prescribed by law, and obtaining the person's consent would likely impede those duties</li>
          <li>when otherwise permitted under the Act on the Protection of Personal Information or other laws</li>
        </ul>

        <h2 class="text-2xl font-semibold text-foreground mt-8 mb-4">
          Privacy protection and security
        </h2>
        <p class="mb-3">
          The Administrator takes necessary and appropriate security measures to prevent leakage, loss or damage of the personal information it handles and to manage it safely. For example:
        </p>
        <ul class="list-disc list-inside mb-4 space-y-2 ml-4">
          <li>Post content goes directly from your browser to the destination service and does not pass through this Service's server</li>
          <li>All fonts, images and scripts used to display the pages are served from this Service's server and are not loaded from external services</li>
          <li>The last-used destination server is stored only in your browser</li>
        </ul>

        <h2 class="text-2xl font-semibold text-foreground mt-8 mb-4">
          Users' rights
        </h2>
        <p>
          This Service itself holds no personal information. For rights such as disclosure, correction and deletion of the information handled in the Common Infrastructure, please see the <a
            href="https://highemerly.net/privacy.html"
            target="_blank"
            rel="noopener noreferrer"
            class="text-link hover:text-link-hover underline"
          >Common Privacy Policy</a>.
        </p>

        <h2 class="text-2xl font-semibold text-foreground mt-8 mb-4">
          Changes to this policy
        </h2>
        <p>
          This policy may be changed. For important changes, we will give notice on this Service in advance.
        </p>

        <h2 class="text-2xl font-semibold text-foreground mt-8 mb-4">
          Contact
        </h2>
        <p>
          For exercising your rights, and for complaints or questions about privacy, please contact us <a
            href="https://highemerly.net/contact.html"
            target="_blank"
            rel="noopener noreferrer"
            class="text-link hover:text-link-hover underline"
          >here</a>.
        </p>
      </div>
    </article>
  </div>
</template>

<script setup>
import { useI18n } from 'vue-i18n'

const { t: $t } = useI18n()
</script>
