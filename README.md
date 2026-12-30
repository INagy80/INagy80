<picture>
  <source media="(max-width: 600px)" srcset="assets/portfolio/ibrahim-sayed-mobile.svg">
  <img src="assets/portfolio/ibrahim-sayed.svg" alt="Ibrahim Sayed · Software Engineer in Essen, Germany" width="100%">
</picture>

I’m **Ibrahim Sayed**, a **software engineer** based in Essen, Germany. I build web and mobile applications, design the APIs behind them and keep them running in production.

A lot of my work connects software to physical devices. I’ve built a system that lets one person control four café displays from a phone, and a navigation system that helps a robot explore unfamiliar rooms.

[**Email me**](mailto:i.nagy80@yahoo.com) &nbsp; · &nbsp; [LinkedIn](https://www.linkedin.com/in/ibrahim-sayed-85b624314/) &nbsp; · &nbsp; [Production](#production-projects) &nbsp; · &nbsp; [Personal projects](#academic-and-personal-projects) &nbsp; · &nbsp; [Tech stack](#tech-stack) &nbsp; · &nbsp; [GitHub stats](#github-stats)

<br>

## Production projects

<p align="center">
  <a href="https://www.anoubis-cyber.com/?lang=en"><img width="410" src="assets/portfolio/cyber-anoubis.webp" alt="Cyber Anoubis"></a>
</p>

I own **[Cyber Anoubis](https://www.anoubis-cyber.com/?lang=en)**, a software company in Essen. I build our products, including **Scarab**, and work directly with clients on ordering systems, loyalty programmes and tools for field teams.

| Project | What it does |
| :--- | :--- |
| [**Cyber Anoubis**](https://www.anoubis-cyber.com/?lang=en) | Clients book consultations, manage their services and track invoices in one portal. |
| [**Scarab**](https://scarab.anoubis-cyber.com/digital-signage?lang=en) | Teams pair screens through the cloud and publish playlists that play offline. |
| [**Stadtcafé Cordes**](https://www.cordes-cafe.de/) | Customers order cakes, request custom designs and track pickup times. |
| [**Al-Midan**](https://al-midan.de/de) | Guests reserve tables, browse the menu and call a waiter from their phone. |
| [**Caramella**](https://caramella-essen.de/de) | The café shares seasonal specials and offers digital loyalty cards. |
| [**Orange**](https://orange-essen.de/de) | Staff update four juice bar displays from a phone and offer menus in three languages. |
| [**Coal & Bean**](https://coalandbean.com/de) | Dynamic QR codes and NFC cards open the menu or loyalty club without reprinting. |
| [**Glow**](https://glow-menu-production.up.railway.app/de) | Guests order at the table and split the bill by item. |
| [**XAFÉ**](https://xafe-essen.de/) | Customers track their progress towards rewards at checkout. |
| [**EMRX Sicherheit**](https://emrxsicherheit.com/) | Visitors request security services online and staff check in for shifts. |
| [**Schmeuser**](https://schmeusersecurity.de/) | Patrol teams record checkpoint visits offline and sync reports when coverage returns. |

<br>

## Academic and personal projects

<img src="assets/portfolio/workbench.svg" alt="A rover navigating around obstacles and a Flipper Zero reading a filament spool" width="100%">

I worked on autonomous navigation and ride sharing at the **University of Duisburg-Essen**. My personal projects include computer vision and two NFC apps for Flipper Zero.

| Project | How I built it |
| :--- | :--- |
| [**Husarion Panther**](https://github.com/INagy80/Husarion_Panther) | I used ROS 2 and Nav2 for autonomous exploration. When a target falls on an obstacle, my [A* planner](https://github.com/INagy80/Husarion_Panther/blob/main/exploration_node_Cl2.py#L596-L675) searches for a nearby free cell. |
| [**SEP-Drive**](https://github.com/INagy80/SEP-Drive) | I led a team building a ride-sharing simulator in Spring Boot and Angular. Our [WebSocket service](https://github.com/INagy80/SEP-Drive/blob/main/frontend/Angular/src/app/services/websocket.service.ts#L53-L101) uses STOMP to deliver trip updates, chat and payment notifications. |
| **UDECard+** | I extended [Alexander Hahn’s UDECard](https://github.com/hahnworks/UDECard) for Flipper Zero. My read-only app compares campus card balances and transaction counts between scans and flags inconsistent readings. |
| **Bambu Lens** | I wrote a Flipper Zero app in C that reads Bambu Lab spool tags over NFC. It identifies the filament and lights the device’s LED in the spool’s colour. |
| [**Webcam controller**](https://github.com/INagy80/Mario) | I used OpenCV and MediaPipe to steer with both wrists and jump with a head lift. A dead zone in the [Python control loop](https://github.com/INagy80/Mario/blob/main/custom_input_task.py#L13-L52) filters out small movements. |
| **Mapping drone** | I’m prototyping an autonomous drone that uses 3D LiDAR and a depth camera to map unfamiliar spaces with ROS 2 and SLAM. |

<br>

## Tech stack

### Languages

<img alt="Java, Python, C" src="assets/stack/openjdk-python-c.svg" width="228">
<img alt="C++, TypeScript" src="assets/stack/cplusplus-typescript.svg" width="196">
<img alt="JavaScript, SQL" src="assets/stack/javascript-sql.svg" width="196">
<img alt="Kotlin, Swift" src="assets/stack/kotlin-swift.svg" width="176">
<img alt="HTML5, CSS" src="assets/stack/html5-css.svg" width="168">

### Web and mobile

<img alt="Spring Boot, Angular" src="assets/stack/springboot-angular.svg" width="229">
<img alt="React, Next.js" src="assets/stack/react-nextdotjs.svg" width="186">
<img alt="Node.js, Express" src="assets/stack/nodedotjs-express.svg" width="202">
<img alt="Flask, Android" src="assets/stack/flask-android.svg" width="183">
<img alt="SwiftUI, Vite" src="assets/stack/swift-vite.svg" width="178">
<img alt="Tailwind CSS" src="assets/stack/tailwindcss.svg" width="137">

### Data and messaging

<img alt="PostgreSQL, MongoDB" src="assets/stack/postgresql-mongodb.svg" width="240">
<img alt="Redis, Supabase" src="assets/stack/redis-supabase.svg" width="194">
<img alt="Kafka, WebSocket" src="assets/stack/apachekafka-websocket.svg" width="210">
<img alt="Socket.IO, Stripe" src="assets/stack/socketdotio-stripe.svg" width="205">

### Cloud and delivery

<img alt="AWS, Docker" src="assets/stack/aws-docker.svg" width="172">
<img alt="Kubernetes" src="assets/stack/kubernetes.svg" width="124">
<img alt="GitHub Actions" src="assets/stack/githubactions.svg" width="150">
<img alt="Railway, Vercel" src="assets/stack/railway-vercel.svg" width="192">
<img alt="Git, GitLab" src="assets/stack/git-gitlab.svg" width="159">

### Testing and operations

<img alt="Playwright, Cypress" src="assets/stack/playwright-cypress.svg" width="227">
<img alt="k6, Vitest" src="assets/stack/k6-vitest.svg" width="152">
<img alt="Prometheus, Grafana" src="assets/stack/prometheus-grafana.svg" width="234">
<img alt="n8n" src="assets/stack/n8n.svg" width="66">

### Robotics and hardware

<img alt="ROS 2, Nav2" src="assets/stack/ros-nav2.svg" width="166">
<img alt="SLAM Toolbox, Gazebo" src="assets/stack/slamtoolbox-gazebo.svg" width="239">
<img alt="RViz, OpenCV" src="assets/stack/rviz-opencv.svg" width="176">
<img alt="MediaPipe, NFC" src="assets/stack/mediapipe-nfc.svg" width="191">
<img alt="Flipper Zero" src="assets/stack/flipperzero.svg" width="132">

<br>

<details>
<summary><strong>More tools and frameworks</strong></summary>

- **Interface development** · Bootstrap, Chakra UI
- **API development** · REST, JWT, Server-Sent Events, STOMP
- **Robotics** · Colcon, URDF, TF2, sensor fusion, path planning
- **Network and application testing** · Wireshark, Burp Suite, Nmap, Kali Linux, Ghidra

</details>

<br>

## GitHub stats

<p align="center">
  <a href="https://github.com/INagy80?tab=overview"><img src="https://raw.githubusercontent.com/INagy80/INagy80/output/assets/streak.svg" width="410" alt="Ibrahim Sayed’s total contributions and current and longest streaks"></a>
  <a href="https://github.com/INagy80?tab=repositories"><img src="https://raw.githubusercontent.com/INagy80/INagy80/output/assets/overview.svg" width="410" alt="Ibrahim Sayed’s public repositories, stars, commits, pull requests and issues"></a>
</p>

<p align="center">
  <a href="https://github.com/INagy80?tab=repositories"><img src="https://raw.githubusercontent.com/INagy80/INagy80/output/assets/languages.svg" width="480" alt="Most used languages by code size in my public repositories, excluding forks"></a>
</p>

### Contribution calendar

<a href="https://github.com/INagy80?tab=overview#js-contribution-activity-description"><img src="https://raw.githubusercontent.com/INagy80/INagy80/output/assets/snake.svg" alt="A snake collects the active days on INagy80’s GitHub contribution calendar for the past year" width="100%"></a>

<details>
<summary><strong>How the snake finds its next meal</strong></summary>

I use breadth-first search to find the nearest active day the snake can reach without crossing its body. Each square disappears as the snake reaches it. The bar grows by that day’s contribution count.

A [GitHub Actions workflow](.github/workflows/activity.yml) reads my public calendar and refreshes the graphics daily. The calendar follows GitHub’s contribution visibility settings. The public commit count excludes private repositories. Language percentages reflect code size in my public repositories, excluding forks.

</details>

---

**Looking for a software engineer?** [Email me](mailto:i.nagy80@yahoo.com) or [connect on LinkedIn](https://www.linkedin.com/in/ibrahim-sayed-85b624314/). I’d love to hear what your team is building.
