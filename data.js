// Toàn bộ kiến thức của trang. Bảng IP trong lời giải câu 4 được net.js tính ra, không gõ tay.

const LAYERS = [
  { n: 7, en: 'Application', vi: 'Ứng dụng', g: 0, pdu: 'Dữ liệu (data)',
    fn: 'Cung cấp giao tiếp giữa chương trình ứng dụng của người dùng với hệ thống mạng.',
    ex: 'HTTP, FTP, SMTP, DNS, Telnet',
    like: 'Nội dung bạn muốn viết trong lá thư.',
    q: 'Trình duyệt Chrome có phải là tầng Application không?',
    a: 'Không. Chrome là phần mềm nằm phía trên. Tầng Application là giao thức mà Chrome dùng để nói chuyện qua mạng, ví dụ HTTP.' },
  { n: 6, en: 'Presentation', vi: 'Trình bày', g: 0, pdu: 'Dữ liệu (data)',
    fn: 'Đảm bảo dạng biểu diễn thông tin để hai hệ thống khác nhau vẫn hiểu được nhau: mã hoá, giải mã, nén, định dạng.',
    ex: 'ASCII, JPEG, GIF, MPEG, mã hoá dữ liệu',
    like: 'Dịch lá thư sang ngôn ngữ người nhận đọc được, hoặc viết bằng mật mã.',
    q: 'Nếu bên gửi nén dữ liệu mà bên nhận không giải nén thì sao?',
    a: 'Dữ liệu vẫn tới đủ từng bit, nhưng ứng dụng nhận không hiểu. Tới nơi và hiểu được là hai việc khác nhau, nên cần một tầng riêng lo phần biểu diễn.' },
  { n: 5, en: 'Session', vi: 'Phiên', g: 0, pdu: 'Dữ liệu (data)',
    fn: 'Thiết lập, quản lý và kết thúc các phiên trao đổi dữ liệu giữa các ứng dụng.',
    ex: 'NetBIOS, RPC',
    like: 'Bắt đầu, giữ nhịp và chào kết thúc một cuộc nói chuyện.',
    q: 'Phiên ở tầng 5 khác kết nối TCP ở tầng 4 chỗ nào?',
    a: 'Kết nối TCP lo việc chuyển byte tin cậy. Phiên lo cuộc đối thoại giữa hai ứng dụng: ai được nói, bắt đầu và kết thúc lúc nào. Một phiên có thể kéo dài qua nhiều kết nối.' },
  { n: 4, en: 'Transport', vi: 'Vận chuyển', g: 1, pdu: 'Segment (TCP), datagram (UDP)',
    fn: 'Chuyển dữ liệu giữa hai ứng dụng ở hai đầu: chia nhỏ và ghép lại, đánh số thứ tự, chọn cách truyền có hoặc không đảm bảo tin cậy.',
    ex: 'TCP, UDP, số cổng (port)',
    like: 'Chia bưu kiện lớn thành nhiều gói có đánh số, ghi rõ giao cho phòng nào.',
    q: 'Máy tính chỉ có một địa chỉ IP, vậy sao vừa nghe nhạc vừa lướt web mà dữ liệu không lẫn?',
    a: 'Nhờ số cổng ở tầng Transport. IP đưa gói tin tới đúng máy, còn số cổng đưa dữ liệu tới đúng ứng dụng trên máy đó.' },
  { n: 3, en: 'Network', vi: 'Mạng', g: 2, pdu: 'Packet (gói tin)',
    fn: 'Dùng địa chỉ logic (IP) để xác định đường đi và chuyển gói tin qua nhiều mạng khác nhau.',
    ex: 'IP, ICMP, thiết bị Router',
    like: 'Bưu điện đọc địa chỉ trên phong bì rồi chọn tuyến đường.',
    q: 'Đã có địa chỉ MAC, vì sao vẫn cần địa chỉ IP?',
    a: 'Địa chỉ MAC gắn với card mạng và không cho biết máy nằm ở đâu. Địa chỉ IP có phần mạng, nên router chỉ cần nhớ đường tới từng mạng, không phải nhớ hàng tỉ máy.' },
  { n: 2, en: 'Data Link', vi: 'Liên kết dữ liệu', g: 3, pdu: 'Frame (khung)',
    fn: 'Đóng gói dữ liệu thành frame, dùng địa chỉ MAC để chuyển trong cùng một mạng, phát hiện lỗi truyền. Gồm hai lớp con: LLC giao tiếp với tầng mạng ở trên, MAC điều khiển việc truy cập đường truyền.',
    ex: 'Ethernet, địa chỉ MAC, thiết bị Switch và Bridge',
    like: 'Người giao hàng chặng ngắn, chỉ lo đưa tới đúng nhà kế tiếp.',
    q: 'Tầng này phát hiện frame bị lỗi thì làm gì?',
    a: 'Với Ethernet, frame lỗi bị loại bỏ, không được sửa. Việc gửi lại do tầng trên lo, ví dụ TCP.' },
  { n: 1, en: 'Physical', vi: 'Vật lý', g: 3, pdu: 'Bit',
    fn: 'Truyền dòng bit qua đường truyền vật lý. Quy định về điện, đầu nối, cự ly và tốc độ.',
    ex: 'Cáp UTP, cáp quang, sóng vô tuyến, Hub, Repeater',
    like: 'Con đường và chiếc xe chở thư.',
    q: 'Tầng Vật lý có hiểu nội dung dữ liệu không?',
    a: 'Không. Nó chỉ thấy các bit 0 và 1 dưới dạng tín hiệu điện, ánh sáng hoặc sóng.' },
];

const TCPIP = [
  { name: 'Application', vi: 'Ứng dụng', g: 0, osi: 'Application, Presentation, Session (tầng 7, 6, 5)', ex: 'HTTP, FTP, SMTP, DNS, DHCP' },
  { name: 'Transport', vi: 'Vận chuyển', g: 1, osi: 'Transport (tầng 4)', ex: 'TCP, UDP' },
  { name: 'Internet', vi: 'Liên mạng', g: 2, osi: 'Network (tầng 3)', ex: 'IP, ICMP, IGMP, ARP' },
  { name: 'Network Access', vi: 'Truy cập mạng', g: 3, osi: 'Data Link, Physical (tầng 2, 1)', ex: 'Ethernet, Wi-Fi' },
];

// Mô phỏng đóng gói. hdr: các phần đang bọc quanh dữ liệu.
const ENCAP = [
  { side: 0, l: 7, hdr: [], t: 'Bạn bấm mở một trang web. Tầng Application tạo ra yêu cầu HTTP. Giả sử yêu cầu này dài 100 byte.' },
  { side: 0, l: 6, hdr: [], t: 'Tầng Presentation lo dạng biểu diễn: mã ký tự, nén, mã hoá nếu cần. Trong ví dụ này ta giữ nguyên 100 byte cho dễ theo dõi.' },
  { side: 0, l: 5, hdr: [], t: 'Tầng Session mở và quản lý phiên trao đổi giữa trình duyệt và máy chủ web.' },
  { side: 0, l: 4, hdr: ['T'], t: 'Tầng Transport thêm header TCP (ít nhất 20 byte), trong đó có số cổng và số thứ tự. Lúc này dữ liệu được gọi là segment, dài 120 byte.' },
  { side: 0, l: 3, hdr: ['I', 'T'], t: 'Tầng Network thêm header IP (ít nhất 20 byte) chứa IP nguồn và IP đích. Lúc này gọi là packet, dài 140 byte.' },
  { side: 0, l: 2, hdr: ['E', 'I', 'T', 'F'], t: 'Tầng Data Link thêm header Ethernet 14 byte chứa địa chỉ MAC ở đầu, và 4 byte kiểm lỗi FCS ở cuối. Lúc này gọi là frame, dài 158 byte.' },
  { side: 0, l: 1, hdr: ['B'], t: 'Tầng Physical biến frame thành 158 × 8 = 1264 bit và phát lên dây dưới dạng tín hiệu.' },
  { side: 1, l: 1, hdr: ['B'], t: 'Bên nhận đồng bộ và đọc lại dòng bit, rồi báo cho tầng Data Link là có frame tới.' },
  { side: 1, l: 2, hdr: ['E', 'I', 'T', 'F'], t: 'Tầng Data Link dùng phần FCS ở cuối để kiểm tra lỗi. Frame lỗi thì bị bỏ. Frame tốt và đúng địa chỉ MAC thì được gỡ header, trailer rồi đưa lên trên.' },
  { side: 1, l: 3, hdr: ['I', 'T'], t: 'Tầng Network kiểm tra IP đích. Đúng là của mình thì gỡ header IP và chuyển phần còn lại lên trên.' },
  { side: 1, l: 4, hdr: ['T'], t: 'Tầng Transport sắp xếp các segment theo số thứ tự, gửi tin báo nhận ACK, rồi dựa vào số cổng để biết giao cho ứng dụng nào.' },
  { side: 1, l: 5, hdr: [], t: 'Tầng Session đảm bảo phiên trao đổi đã nhận đủ thông điệp.' },
  { side: 1, l: 6, hdr: [], t: 'Tầng Presentation chuyển dữ liệu về dạng ứng dụng đọc được: giải mã, giải nén.' },
  { side: 1, l: 7, hdr: [], t: 'Máy chủ web nhận được đúng 100 byte yêu cầu HTTP ban đầu. Mỗi tầng bên nhận chỉ gỡ đúng phần mà tầng cùng tên bên gửi đã thêm vào.' },
];

// Sơ đồ trao đổi thông điệp. m: [từ, tới, nhãn, lời giải thích, tuỳ chọn]
const SEQ = {
  tcp: {
    name: 'TCP: bắt tay rồi gửi', actors: ['Máy gửi', 'Máy nhận'],
    m: [
      [0, 1, 'SYN', 'Bước 1 của bắt tay ba bước: máy gửi xin mở kết nối.'],
      [1, 0, 'SYN, ACK', 'Bước 2: máy nhận đồng ý và cũng xin mở chiều ngược lại.'],
      [0, 1, 'ACK', 'Bước 3: máy gửi xác nhận. Kết nối đã mở và bây giờ mới gửi dữ liệu.'],
      [0, 1, 'Dữ liệu 1', 'Mỗi đoạn dữ liệu có số thứ tự.'],
      [1, 0, 'ACK 1', 'Bên nhận báo đã nhận đoạn 1.'],
      [0, 1, 'Dữ liệu 2', 'Đoạn 2 bị mất trên đường. Bên nhận không hề biết nên không báo nhận.', 'x'],
      [0, 1, 'Dữ liệu 2 (gửi lại)', 'Chờ quá lâu không thấy ACK, máy gửi tự gửi lại. Đây chính là cơ chế tạo ra độ tin cậy.'],
      [1, 0, 'ACK 2', 'Đã nhận đủ và đúng thứ tự. Đổi lại, TCP tốn thêm thời gian và lưu lượng.'],
    ] },
  udp: {
    name: 'UDP: gửi thẳng', actors: ['Máy gửi', 'Máy nhận'],
    m: [
      [0, 1, 'Dữ liệu 1', 'Không bắt tay, gửi ngay từ gói đầu tiên.'],
      [0, 1, 'Dữ liệu 2', 'Gói 2 bị mất. UDP không có ACK nên máy gửi không biết và cũng không gửi lại.', 'x'],
      [0, 1, 'Dữ liệu 3', 'Vẫn gửi tiếp. Với cuộc gọi thoại, mất một mẩu âm thanh rất ngắn dễ chịu hơn là dừng lại chờ gửi lại.'],
      [0, 1, 'Dữ liệu 4', 'Header UDP chỉ 8 byte, trong khi TCP ít nhất 20 byte. Nhanh và nhẹ, nhưng không đảm bảo.'],
    ] },
  web: {
    name: 'Mở một trang web, từ đầu tới cuối', actors: ['Máy bạn', 'Router', 'DNS', 'Web'],
    m: [
      [0, 1, 'DHCP: xin IP', 'Vừa vào mạng, máy bạn chưa có địa chỉ IP nên dùng DHCP để xin. Ở mạng gia đình, router thường kiêm luôn DHCP server.'],
      [1, 0, 'IP, mask, gateway, DNS', 'Máy bạn nhận đủ bốn thông tin: địa chỉ IP, subnet mask, default gateway và địa chỉ DNS server.'],
      [0, 1, 'ARP: MAC của gateway?', 'DNS server nằm ở mạng khác, nên gói tin phải đi qua gateway. Máy bạn dùng ARP để hỏi địa chỉ MAC của gateway.'],
      [0, 2, 'DNS: www.example.com?', 'Con người nhớ tên, còn mạng cần địa chỉ IP. Máy bạn hỏi DNS để đổi tên miền thành IP.'],
      [2, 0, '203.0.113.10', 'DNS trả về địa chỉ IP. Địa chỉ này thuộc dải dành riêng cho ví dụ minh hoạ.'],
      [0, 3, 'TCP: SYN', 'Có IP rồi, máy bạn bắt tay ba bước với máy chủ web. Cổng đích là 80 (HTTP) hoặc 443 (HTTPS).'],
      [3, 0, 'SYN, ACK', 'Máy chủ web đồng ý. Máy bạn gửi ACK là xong bắt tay.'],
      [0, 3, 'HTTP: GET /', 'Kết nối đã sẵn sàng, trình duyệt gửi yêu cầu lấy trang.'],
      [3, 0, '200 OK + HTML', 'Máy chủ trả về nội dung trang. Trình duyệt vẽ trang lên màn hình.'],
    ] },
  dhcp: {
    name: 'DHCP: cấp IP tự động', actors: ['Máy mới', 'DHCP Server'],
    m: [
      [0, 1, 'Discover', 'Máy mới chưa có IP, cũng chưa biết server ở đâu, nên phát quảng bá: nguồn 0.0.0.0, đích 255.255.255.255.'],
      [1, 0, 'Offer', 'Server đề nghị một địa chỉ còn trống, ví dụ 192.168.1.50.'],
      [0, 1, 'Request', 'Máy mới chính thức xin dùng địa chỉ đó. Gói này cũng phát quảng bá, để các DHCP server khác (nếu có) biết mình không được chọn.'],
      [1, 0, 'ACK', 'Server xác nhận và cho thuê địa chỉ trong một thời hạn (lease), kèm subnet mask, gateway và DNS.'],
    ] },
  dns: {
    name: 'DNS: đổi tên miền thành IP', actors: ['Máy bạn', 'DNS Server', 'DNS cấp cao hơn'],
    m: [
      [0, 1, 'www.example.com?', 'Máy bạn hỏi DNS server đã được cấu hình sẵn (thường do DHCP cấp).'],
      [1, 2, 'Hỏi máy chủ gốc', 'Server này chưa biết câu trả lời, nên hỏi lên máy chủ gốc (root).'],
      [2, 1, 'Hãy hỏi máy chủ .com', 'Máy chủ gốc không biết IP cuối cùng, chỉ chỉ đường tới máy chủ quản lý đuôi .com.'],
      [1, 2, 'Hỏi máy chủ .com', 'Tiếp tục hỏi, và được chỉ tới máy chủ quản lý tên miền example.com.'],
      [2, 1, '203.0.113.10', 'Máy chủ quản lý example.com trả về địa chỉ IP.'],
      [1, 0, '203.0.113.10', 'DNS server trả lời máy bạn và lưu lại một thời gian (cache), nên lần sau trả lời được ngay.'],
    ] },
  http: {
    name: 'HTTP: tải trang web', actors: ['Trình duyệt', 'Web Server'],
    m: [
      [0, 1, 'Bắt tay TCP', 'HTTP dùng TCP nên phải mở kết nối trước, mặc định tới cổng 80.'],
      [0, 1, 'GET /index.html', 'Trình duyệt yêu cầu một tài nguyên.'],
      [1, 0, '200 OK + HTML', 'Server trả mã trạng thái và nội dung. Mã 404 nghĩa là không tìm thấy.'],
      [0, 1, 'GET /logo.png', 'Trong HTML có nhắc tới ảnh, nên trình duyệt gửi tiếp yêu cầu. HTTP không tự nhớ trạng thái: mỗi yêu cầu là độc lập.'],
      [1, 0, '200 OK + ảnh', 'HTTPS là HTTP chạy trong một kênh mã hoá TLS, cổng 443. Người nghe lén không đọc được nội dung.'],
    ] },
  ftp: {
    name: 'FTP chủ động (active)', actors: ['FTP Client', 'FTP Server'],
    m: [
      [0, 1, 'Kết nối cổng 21', 'Mở kết nối điều khiển. Kết nối này chỉ dùng để ra lệnh.'],
      [0, 1, 'USER, PASS', 'Đăng nhập. FTP gốc gửi mật khẩu không mã hoá, nên nay thường được thay bằng SFTP hoặc FTPS.'],
      [0, 1, 'RETR baitap.pdf', 'Ra lệnh tải tập tin về. Muốn tải lên thì dùng lệnh STOR.'],
      [1, 0, 'Dữ liệu (cổng 20)', 'Client đã báo trước (lệnh PORT) nó đang chờ ở cổng nào. Server chủ động nối từ cổng 20 tới cổng đó để chở dữ liệu. Tường lửa hoặc NAT phía client hay chặn, vì đây là kết nối từ ngoài vào.'],
      [1, 0, '226 Hoàn tất', 'Báo kết quả trên kết nối điều khiển. Dùng hai kết nối riêng là đặc điểm nổi bật nhất của FTP.'],
    ] },
  ftpp: {
    name: 'FTP bị động (passive)', actors: ['FTP Client', 'FTP Server'],
    m: [
      [0, 1, 'Kết nối cổng 21', 'Kết nối điều khiển vẫn mở như chế độ chủ động, sau đó đăng nhập bằng USER và PASS.'],
      [0, 1, 'PASV', 'Client nói: tôi muốn dùng chế độ bị động, hãy cho tôi một cổng.'],
      [1, 0, '227, cổng 50000', 'Server mở một cổng ngẫu nhiên, ví dụ 50000, và báo số cổng cho client.'],
      [0, 1, 'Kết nối cổng 50000', 'Lần này client là bên mở kết nối dữ liệu. Kết nối đi từ trong ra ngoài nên tường lửa phía client thường cho qua.'],
      [0, 1, 'RETR baitap.pdf', 'Lệnh tải tập tin vẫn đi trên kết nối điều khiển, cổng 21.'],
      [1, 0, 'Dữ liệu', 'Dữ liệu đi trên kết nối cổng 50000. Đổi lại, phía server phải cho phép một dải cổng để client nối vào.'],
      [1, 0, '226 Hoàn tất', 'Xong tập tin thì đóng kết nối dữ liệu, còn kết nối điều khiển vẫn giữ.'],
    ] },
  relay: {
    name: 'DHCP relay: server ở mạng khác', actors: ['Máy mới', 'Router (relay)', 'DHCP Server'],
    m: [
      [0, 1, 'Discover (quảng bá)', 'Máy mới phát quảng bá trong mạng của mình. Router không chuyển gói quảng bá sang mạng khác, nên bình thường server sẽ không nhận được.'],
      [1, 2, 'Discover (gửi thẳng)', 'Router được cấu hình làm relay nên gửi tiếp yêu cầu thẳng tới IP của server. Nó ghi kèm địa chỉ cổng của mình để server biết máy mới thuộc mạng nào.'],
      [2, 1, 'Offer', 'Dựa vào địa chỉ đó, server chọn IP trong đúng dải (scope) của mạng ấy.'],
      [1, 0, 'Offer', 'Router chuyển lời đề nghị về cho máy mới.'],
      [0, 1, 'Request', 'Máy mới xin dùng địa chỉ được đề nghị, vẫn bằng quảng bá.'],
      [1, 2, 'Request', 'Router chuyển tiếp cho server.'],
      [2, 1, 'ACK', 'Server xác nhận cho thuê địa chỉ.'],
      [1, 0, 'ACK', 'Máy mới nhận đủ cấu hình. Nhờ relay, một DHCP server phục vụ được nhiều mạng con.'],
    ] },
  mail: {
    name: 'SMTP, POP3, IMAP: thư điện tử', actors: ['An', 'Server của An', 'Server của Bình', 'Bình'],
    m: [
      [0, 1, 'SMTP', 'An gửi thư đi. SMTP là giao thức đẩy thư.'],
      [1, 2, 'SMTP', 'Server của An dùng SMTP (cổng 25) chuyển thư tới server của Bình.'],
      [3, 2, 'Có thư mới không?', 'Bình mở ứng dụng thư. Việc lấy thư về dùng POP3 (cổng 110) hoặc IMAP (cổng 143).'],
      [2, 3, 'POP3 / IMAP', 'POP3 thường tải thư về máy rồi xoá trên server. IMAP giữ thư trên server nên đồng bộ được nhiều thiết bị.'],
    ] },
  arp: {
    name: 'ARP: từ IP tìm ra MAC', actors: ['Máy A', 'Máy B', 'Máy C'],
    m: [
      [0, 2, 'Ai có 192.168.1.20?', 'Máy A biết IP của máy B nhưng chưa biết MAC, nên hỏi quảng bá cả mạng. Máy B và máy C đều nghe thấy.'],
      [1, 0, 'Tôi, MAC là BB', 'Chỉ máy B trả lời, gửi thẳng cho A. Máy C bỏ qua.'],
      [0, 1, 'Frame tới MAC BB', 'Máy A lưu kết quả vào bảng ARP rồi gửi dữ liệu. Nếu đích ở mạng khác, máy A sẽ hỏi MAC của gateway chứ không hỏi MAC của máy đích.'],
    ] },
  arp2: {
    name: 'ARP: hai máy khác mạng', actors: ['Máy A', 'Router', 'Máy B'],
    m: [
      [0, 1, 'Ai có 192.168.1.1?', 'Máy A (192.168.1.10) muốn gửi cho máy B (192.168.2.10). So với subnet mask thấy khác mạng, nên A không hỏi MAC của B mà hỏi MAC của default gateway.'],
      [1, 0, 'Tôi, MAC là R1', 'Router trả lời bằng MAC của cổng nối với mạng của A. Máy A lưu vào bảng ARP để lần sau khỏi hỏi.'],
      [0, 1, 'IP tới B, MAC tới R1', 'Đây là điểm mấu chốt: IP đích là máy B, còn MAC đích là router.'],
      [1, 2, 'Ai có 192.168.2.10?', 'Router gỡ frame, đọc IP đích, tra bảng định tuyến thấy mạng 192.168.2.0 nối trực tiếp ở cổng kia. Nó dùng ARP để hỏi MAC của B.'],
      [2, 1, 'Tôi, MAC là BB', 'Chỉ máy B trả lời.'],
      [1, 2, 'IP tới B, MAC tới BB', 'Router đóng frame mới: MAC nguồn là cổng R2, MAC đích là BB. IP nguồn và IP đích vẫn giữ nguyên từ đầu.'],
    ] },
  proxy: {
    name: 'Proxy ARP: router trả lời thay', actors: ['Máy A', 'Router', 'Máy B'],
    m: [
      [0, 1, 'Ai có 192.168.2.10?', 'Máy A không dùng gateway và tưởng B ở cùng mạng, ví dụ do đặt subnet mask quá rộng. Vì vậy nó hỏi thẳng MAC của B.'],
      [1, 0, 'Tôi, MAC là R1', 'Gói ARP quảng bá không qua được router. Nhưng router đang bật Proxy ARP và biết đường tới B, nên trả lời thay bằng MAC của chính cổng mình.'],
      [0, 1, 'IP tới B, MAC tới R1', 'Máy A tin rằng R1 là MAC của B và gửi gói tin đi.'],
      [1, 2, 'Chuyển tiếp cho B', 'Router chuyển tiếp như bình thường. Cách làm chuẩn vẫn là đặt đúng mask và default gateway, Proxy ARP chỉ là giải pháp chữa cháy.'],
    ] },
  ping: {
    name: 'ICMP: lệnh ping', actors: ['Máy A', 'Máy B'],
    m: [
      [0, 1, 'Echo Request', 'Lệnh ping gửi thông điệp ICMP hỏi xem máy kia có phản hồi không.'],
      [1, 0, 'Echo Reply', 'Có trả lời nghĩa là đường đi hai chiều thông. Không trả lời thì chưa chắc máy kia tắt, có thể tường lửa đang chặn ICMP.'],
    ] },
};

const SERVICES = [
  { k: 'http', name: 'HTTP / HTTPS', full: 'Hypertext Transfer Protocol', port: 'TCP 80 / TCP 443',
    what: 'Giao thức client/server của World Wide Web: trình duyệt yêu cầu, web server trả về trang.',
    broke: 'Ping được máy chủ nhưng trang web không mở.' },
  { k: 'ftp', name: 'FTP', full: 'File Transfer Protocol', port: 'TCP 21 (lệnh), TCP 20 (dữ liệu, chế độ chủ động)',
    what: 'Truyền tập tin giữa máy khách và máy chủ, tải lên hoặc tải về, không phụ thuộc hệ điều hành.',
    broke: 'Đăng nhập được nhưng không tải được tập tin: thường do kết nối dữ liệu bị chặn.' },
  { k: 'tftp', name: 'TFTP', full: 'Trivial File Transfer Protocol', port: 'UDP 69',
    what: 'Truyền tập tin như FTP nhưng lược bớt chức năng để nhẹ hơn: không đăng nhập, không liệt kê thư mục. Hay dùng để nạp cấu hình cho router, switch.',
    broke: 'Không sao lưu hoặc nạp được cấu hình thiết bị qua mạng.' },
  { k: 'dns', name: 'DNS', full: 'Domain Name System', port: 'UDP 53, TCP 53 khi cần',
    what: 'Phân giải tên miền thành địa chỉ IP, để con người dùng tên dễ nhớ thay cho dãy số.',
    broke: 'Gõ IP thì vào được, gõ tên miền thì không.' },
  { k: 'dhcp', name: 'DHCP', full: 'Dynamic Host Configuration Protocol', port: 'UDP 67 (server), UDP 68 (client)',
    what: 'Tự động cấp địa chỉ IP, subnet mask, gateway và DNS cho các máy trong mạng.',
    broke: 'Máy Windows tự nhận địa chỉ 169.254.x.x và không ra được mạng.' },
  { k: 'mail', name: 'SMTP, POP3, IMAP', full: 'Các giao thức thư điện tử', port: 'TCP 25, TCP 110, TCP 143',
    what: 'SMTP gửi và chuyển thư giữa các server. POP3 và IMAP dùng để lấy thư về đọc.',
    broke: 'Nhận được thư nhưng không gửi được: lỗi nằm ở SMTP, không phải IMAP.' },
  { k: 'telnet', name: 'Telnet / SSH', full: 'Điều khiển máy từ xa bằng dòng lệnh', port: 'TCP 23 / TCP 22',
    what: 'Đăng nhập và gõ lệnh trên một máy ở xa. Telnet gửi mọi thứ không mã hoá, kể cả mật khẩu. SSH làm cùng việc nhưng có mã hoá, nên ngày nay dùng SSH.',
    broke: 'Ping được thiết bị nhưng không đăng nhập từ xa được.' },
  { k: 'arp', name: 'ARP', full: 'Address Resolution Protocol', port: 'Không dùng cổng',
    what: 'Tìm địa chỉ MAC ứng với một địa chỉ IP trong cùng mạng.',
    broke: 'Không gửi được gì trong mạng nội bộ, dù IP cấu hình đúng.' },
  { k: 'ping', name: 'ICMP', full: 'Internet Control Message Protocol', port: 'Không dùng cổng',
    what: 'Báo lỗi và thăm dò đường truyền cho IP. Lệnh ping và traceroute dùng ICMP.',
    broke: 'Ping không thấy trả lời dù máy đích vẫn chạy, nếu tường lửa chặn ICMP.' },
];

// Giao thức thuộc lớp TCP/IP nào (theo sơ đồ trang 24 và 36 của slide bài 3)
const SORT = [
  ['HTTP', 0, 'HTTP là giao thức ứng dụng của web.'],
  ['TCP', 1, 'TCP nằm ở lớp Transport, truyền có kết nối và tin cậy.'],
  ['IP', 2, 'IP lo địa chỉ và chuyển gói tin qua các mạng, thuộc lớp Internet.'],
  ['Ethernet', 3, 'Ethernet bao gồm cả quy định về frame và tín hiệu trên dây, tương ứng tầng 1 và 2 của OSI.'],
  ['DNS', 0, 'DNS là dịch vụ ứng dụng, dù nó phục vụ cho các ứng dụng khác.'],
  ['UDP', 1, 'UDP nằm ở lớp Transport, truyền không kết nối.'],
  ['ICMP', 2, 'ICMP đi kèm với IP để báo lỗi, thuộc lớp Internet.'],
  ['FTP', 0, 'FTP là giao thức ứng dụng để truyền tập tin.'],
  ['Wi-Fi', 3, 'Wi-Fi quy định cách truyền frame qua sóng vô tuyến, thuộc lớp Network Access.'],
  ['ARP', 2, 'Slide xếp ARP vào lớp Internet. Thực chất ARP nằm ở ranh giới giữa tầng 2 và tầng 3, vì nó nối địa chỉ IP với địa chỉ MAC.'],
  ['DHCP', 0, 'DHCP là dịch vụ ứng dụng, chạy trên UDP. Nhiều bạn nhầm sang lớp Internet vì nó cấp IP.'],
  ['SMTP', 0, 'SMTP là giao thức ứng dụng để gửi thư.'],
];

const DEVICES = [
  { d: 'Repeater', l: '1. Physical', by: 'Không đọc địa chỉ', how: 'Khuếch đại tín hiệu để đi xa hơn', col: 'Chung', bc: 'Chung' },
  { d: 'Hub', l: '1. Physical', by: 'Không đọc địa chỉ', how: 'Nhận ở một cổng, phát ra mọi cổng còn lại', col: 'Tất cả các cổng chung một miền', bc: 'Chung' },
  { d: 'Bridge', l: '2. Data Link', by: 'Địa chỉ MAC', how: 'Nối hai đoạn mạng, chỉ chuyển khi cần', col: 'Mỗi cổng một miền', bc: 'Chung' },
  { d: 'Switch', l: '2. Data Link', by: 'Địa chỉ MAC', how: 'Học MAC rồi chuyển đúng cổng', col: 'Mỗi cổng một miền', bc: 'Chung (nếu không chia VLAN)' },
  { d: 'Router', l: '3. Network', by: 'Địa chỉ IP', how: 'Tra bảng định tuyến, chọn đường giữa các mạng', col: 'Mỗi cổng một miền', bc: 'Mỗi cổng một miền' },
  { d: 'Access Point', l: '2. Data Link', by: 'Địa chỉ MAC', how: 'Nối thiết bị Wi-Fi vào mạng có dây', col: 'Các máy chung kênh sóng', bc: 'Chung' },
  { d: 'Firewall', l: '3 và 4, có loại tới tầng 7', by: 'IP, cổng, trạng thái kết nối', how: 'Cho qua hoặc chặn theo luật', col: 'Mỗi cổng một miền', bc: 'Tách, nếu chạy như router' },
];

const FIRE_TABLE = `<table class="stack"><thead><tr><th>Loại</th><th>Tầng</th><th>Cách lọc</th><th>Ưu và nhược</th></tr></thead><tbody>
<tr><td>Lọc gói (packet filtering)</td><td>3 và 4</td><td>Xét riêng từng gói theo IP, cổng, giao thức</td><td>Nhanh, rẻ. Không xem nội dung, dễ bị giả mạo IP</td></tr>
<tr><td>Cổng mức mạch (circuit-level gateway)</td><td>5 (Session)</td><td>Kiểm tra việc thiết lập kết nối, rồi nối hộ hai bên</td><td>Che được mạng nội bộ. Không xem nội dung</td></tr>
<tr><td>Cổng ứng dụng (application gateway, proxy)</td><td>7</td><td>Đứng giữa, đọc và lọc theo từng giao thức như HTTP, FTP</td><td>Kiểm soát chi tiết. Chậm hơn, tốn tài nguyên</td></tr>
<tr><td>Kiểm tra trạng thái nhiều lớp (stateful multilayer inspection)</td><td>3 đến 7</td><td>Nhớ trạng thái từng kết nối, kết hợp cả ba cách trên</td><td>Bảo mật cao, hiệu suất tốt. Đắt và phức tạp</td></tr></tbody></table>`;
const BRIDGE_ROUTER = `<table class="stack"><thead><tr><th>Tiêu chí</th><th>Bridge</th><th>Router</th></tr></thead><tbody>
<tr><td>Tầng OSI</td><td>2 (Data Link)</td><td>3 (Network)</td></tr><tr><td>Dựa vào</td><td>Địa chỉ MAC</td><td>Địa chỉ IP</td></tr>
<tr><td>Đơn vị xử lý</td><td>Frame</td><td>Gói tin (packet)</td></tr><tr><td>Nối</td><td>Các đoạn của cùng một mạng LAN</td><td>Các mạng khác nhau, kể cả LAN với WAN</td></tr>
<tr><td>Gói quảng bá</td><td>Cho đi qua</td><td>Chặn lại</td></tr><tr><td>Chọn đường</td><td>Không</td><td>Có, nhờ bảng định tuyến</td></tr>
<tr><td>Cấu hình, chi phí</td><td>Đơn giản, rẻ</td><td>Phức tạp và đắt hơn</td></tr></tbody></table>`;

// Tìm hiểu từng thiết bị. exam: các đề cuối kỳ đã hỏi. sim: mở mô phỏng tương ứng. essay: câu tự luận liên quan.
const DEVINFO = [
  { k: 'router', name: 'Router', vi: 'Bộ định tuyến', icon: 'router', layer: 'Tầng 3 (Network)',
    what: 'Thiết bị kết nối hai hay nhiều mạng IP khác nhau và chọn đường đi cho gói tin giữa các mạng đó.',
    how: ['Nhận frame, gỡ ra để đọc <b>địa chỉ IP đích</b>.', 'Tra <b>bảng định tuyến</b> để biết phải gửi ra cổng nào.', 'Đóng frame mới cho chặng kế tiếp. MAC thay đổi, IP nguồn và đích giữ nguyên.', 'Không chuyển gói quảng bá sang mạng khác, nên mỗi cổng là một miền quảng bá riêng.'],
    ex: ['Router Wifi ở nhà nối mạng gia đình với nhà cung cấp Internet.', 'Router của trường nối các phòng máy ở những mạng con khác nhau và nối ra Internet.'],
    when: 'Khi hai phòng nằm ở hai mạng con khác nhau mà cần liên lạc, hoặc khi mạng nội bộ cần ra Internet.',
    mix: 'Switch nối các máy trong cùng một mạng. Router nối các mạng với nhau.',
    more: [['Router cứng và router mềm khác nhau thế nào?', '<b>Router cứng</b> là thiết bị chuyên dụng có hệ điều hành riêng, nhanh, chạy ổn định, giá cao hơn. <b>Router mềm</b> là máy tính thường chạy phần mềm định tuyến (ví dụ Windows Server, Linux), rẻ, linh hoạt, nhưng phụ thuộc cấu hình máy. Phòng thực hành thường dùng router mềm để tiết kiệm.'],
      ['Dùng máy tính để bàn làm router cần mấy card mạng?', 'Ít nhất <b>2 card</b>, mỗi card nối một mạng: một cho mạng trong phòng, một cho mạng bên ngoài. Nối thêm mạng nào thì thêm card cho mạng đó. Máy tính làm router là <b>router mềm</b>.'],
      ['Hai phòng đã có switch, muốn liên lạc thì nối và cấu hình router ra sao?', 'Nối mỗi switch vào một cổng router. Đặt IP cho mỗi cổng thuộc đúng mạng con của phòng đó. Trên từng máy, đặt default gateway là IP cổng router của phòng mình.']],
    exam: [['HK2 2018-2019', 'Khái niệm Router và ví dụ thực tế'], ['HK2 2019-2020', 'Khái niệm Router và 2 ví dụ thực tế'], ['HK1 2023-2024', 'Router là gì, cứng hay mềm, khác nhau thế nào'], ['HK2 2024-2025', 'Như trên, thêm: cần bao nhiêu card mạng']], sim: 'router', essay: ['e3a', 'e3c'] },
  { k: 'rwifi', name: 'Router Wifi', vi: 'Bộ định tuyến không dây', icon: 'rwifi', layer: 'Tầng 3, kèm chức năng tầng 2',
    what: 'Một hộp gộp nhiều thiết bị: router nối ra Internet, switch vài cổng LAN và Access Point phát Wi-Fi. Thường kèm NAT, DHCP server và tường lửa đơn giản.',
    how: ['Cổng WAN nối với nhà cung cấp Internet.', 'Cổng LAN và sóng Wi-Fi tạo thành mạng nội bộ riêng.', 'DHCP tự cấp IP cho điện thoại, laptop.', 'NAT đổi địa chỉ dùng riêng thành địa chỉ công cộng khi ra Internet.'],
    ex: ['Hộp phát Wi-Fi nhà mạng lắp ở gia đình.', 'Bộ phát Wi-Fi ở quán cà phê nhỏ, vừa phát sóng vừa nối Internet.'],
    when: 'Khi cần tạo một mạng mới và cho nó ra Internet, ở quy mô nhỏ.',
    mix: 'Access Point chỉ phát sóng để mở rộng mạng sẵn có. Router Wifi tạo ra mạng riêng và định tuyến ra ngoài.',
    more: [['Biến Router Wifi thành Access Point được không?', 'Được. Nhiều loại có sẵn chế độ Access Point. Khi đó nó tắt định tuyến, NAT, DHCP và chỉ còn phát sóng cho mạng có sẵn.']],
    exam: [['HK2 2022-2023', 'Router Wifi là gì, khác Access Point thế nào']], essay: ['e3b'] },
  { k: 'ap', name: 'Access Point', vi: 'Điểm truy cập không dây', icon: 'ap', layer: 'Tầng 2 (Data Link)',
    what: 'Thiết bị phát sóng Wi-Fi để đưa thiết bị không dây vào một mạng có dây đã có sẵn.',
    how: ['Nối vào switch hoặc router bằng dây mạng.', 'Chuyển frame qua lại giữa phía không dây và phía có dây, dựa vào địa chỉ MAC.', 'Không tạo mạng IP mới. Máy nối Wi-Fi nhận IP từ DHCP server của mạng sẵn có.'],
    ex: ['Các bộ phát gắn trần ở thư viện, giảng đường.', 'Bộ phát thêm ở tầng 3 khi sóng từ tầng 1 không tới.'],
    when: 'Khi đã có router và mạng dây, chỉ cần phủ thêm sóng.',
    mix: 'Các máy chung một Access Point phải chia nhau kênh sóng, giống các máy chung một hub.',
    exam: [['HK2 2022-2023', 'Sự khác biệt của Access Point và Router Wifi']], essay: ['e3b'] },
  { k: 'switch', name: 'Switch', vi: 'Bộ chuyển mạch', icon: 'switch', layer: 'Tầng 2 (Data Link)',
    what: 'Thiết bị trung tâm nối nhiều máy trong cùng một mạng LAN, chuyển frame tới đúng cổng của máy nhận.',
    how: ['Đọc <b>MAC nguồn</b> của mỗi frame để học máy nào nằm ở cổng nào, ghi vào bảng MAC.', 'Tra <b>MAC đích</b> trong bảng rồi chỉ gửi ra đúng cổng đó.', 'Chưa biết đích ở đâu thì phát tràn ra mọi cổng còn lại.'],
    ex: ['Switch 24 cổng nối các máy trong một phòng thực hành.', 'Switch nhỏ 5 cổng trên bàn làm việc để chia thêm cổng mạng.'],
    when: 'Khi cần nối nhiều máy trong cùng một phòng, cùng một mạng con.',
    mix: 'Switch vẫn chuyển gói quảng bá tới mọi cổng. Muốn chặn quảng bá phải dùng router hoặc chia VLAN.',
    more: [['Switch đã gửi đúng máy, sao vẫn cần chia mạng con?', 'Vì switch vẫn chuyển gói quảng bá tới mọi máy. Mạng càng đông thì quảng bá (ARP, DHCP) càng nhiều, và một máy có sự cố ảnh hưởng cả mạng. Chia mạng con rồi nối qua router sẽ giữ quảng bá trong từng phòng, đồng thời đặt được chính sách bảo mật riêng.'],
      ['Switch layer 3 là gì?', 'Là switch có thêm khả năng định tuyến giữa các mạng con hoặc VLAN, nên thay được router trong mạng nội bộ.']],
    exam: [['HK2 2018-2019, 2019-2020, 2022-2023', 'Các phòng đã có switch, cần thêm thiết bị gì để các mạng con liên lạc']], sim: 'switch', essay: ['e3d', 'e3f'] },
  { k: 'hub', name: 'Hub', vi: 'Bộ tập trung', icon: 'hub', layer: 'Tầng 1 (Physical)',
    what: 'Thiết bị trung tâm của mạng hình sao, nhận tín hiệu ở một cổng và phát ra tất cả các cổng còn lại.',
    how: ['Chỉ làm việc với tín hiệu điện, không đọc địa chỉ.', 'Mọi máy đều nhận được dữ liệu, máy nào không phải người nhận thì tự bỏ qua.', 'Hai máy cùng gửi một lúc sẽ gây đụng độ, vì tất cả cổng chung một miền đụng độ.'],
    ex: ['Các phòng máy đời cũ, trước khi switch rẻ đi.', 'Bài thực hành Packet Tracer để so sánh với switch.'],
    when: 'Ngày nay hầu như không dùng nữa, đã được switch thay thế.',
    mix: 'Hub gửi cho tất cả, switch gửi cho đúng máy.',
    more: [['Slide chia hub thành những loại nào?', '<b>Hub thụ động</b> chỉ nối dây, không cần nguồn. <b>Hub chủ động</b> tái tạo và khuếch đại tín hiệu trước khi phát. <b>Hub lai</b> nhận nhiều loại cáp khác nhau.']],
    exam: [], sim: 'hub', essay: ['e3d', 'e3f'] },
  { k: 'fire', name: 'Firewall', vi: 'Tường lửa', icon: 'fire', layer: 'Tầng 3 và 4, có loại tới tầng 7',
    what: 'Thiết bị hoặc phần mềm kiểm soát lưu lượng ra vào mạng theo một bộ luật, thường đặt giữa mạng nội bộ và Internet.',
    how: ['Xem địa chỉ IP, số cổng, giao thức và trạng thái kết nối.', 'Dò luật từ trên xuống, gặp luật khớp đầu tiên thì áp dụng.', 'Không khớp luật nào thì chặn.'],
    ex: ['Windows Defender Firewall trên máy tính (phần mềm).', 'Thiết bị tường lửa đặt sau router của công ty (phần cứng).'],
    more: [['Có những loại firewall nào?', FIRE_TABLE]],
    when: 'Khi cần bảo vệ mạng nội bộ và kiểm soát ai được truy cập gì.',
    mix: 'Router trả lời "đi đường nào", firewall trả lời "có được đi không".',
    exam: [], sim: 'fire', essay: ['e3h'] },
  { k: 'repeater', name: 'Repeater', vi: 'Bộ lặp', icon: 'hub', layer: 'Tầng 1 (Physical)',
    what: 'Thiết bị tái tạo và khuếch đại tín hiệu để truyền xa hơn giới hạn của cáp.',
    how: ['Nhận tín hiệu đã yếu ở một đầu.', 'Khôi phục và phát lại ở đầu kia, không đọc nội dung hay địa chỉ.'],
    ex: ['Nối hai toà nhà cách nhau 150 m, khi cáp UTP chỉ đi được 100 m.', 'Bộ lặp trên tuyến cáp quang đường dài.'],
    when: 'Khi khoảng cách vượt giới hạn của cáp mà không cần chia mạng.', mix: 'Repeater nhiều cổng chính là hub.', exam: [], essay: ['e3f'] },
  { k: 'bridge', name: 'Bridge', vi: 'Cầu nối', icon: 'switch', layer: 'Tầng 2 (Data Link)',
    what: 'Thiết bị nối hai đoạn mạng thành một mạng lớn, và chỉ chuyển frame sang đoạn kia khi cần.',
    how: ['Học MAC của các máy ở mỗi phía.', 'Người gửi và người nhận cùng phía thì không chuyển sang phía kia.', 'Khác phía thì chuyển.'],
    ex: ['Nối hai đoạn Ethernet cũ để giảm đụng độ.', 'Linux Bridge nối các máy ảo với nhau, là một bridge bằng phần mềm.'],
    when: 'Bản phần cứng nay đã được switch thay thế.', mix: 'Bridge nhiều cổng chính là switch.',
    more: [['Bridge khác Router ở điểm nào?', BRIDGE_ROUTER]], exam: [], essay: ['e3i'] },
  { k: 'nic', name: 'Card mạng (NIC)', vi: 'Network Interface Card', icon: 'nic', layer: 'Tầng 1 và tầng 2',
    what: 'Phần cứng gắn trong máy để nối máy vào mạng, có dây hoặc không dây. Mỗi card mang một địa chỉ MAC.',
    how: ['Đóng dữ liệu thành frame và đổi thành tín hiệu để gửi.', 'Khi nhận, kiểm tra MAC đích và kiểm lỗi rồi mới đưa lên trên.'],
    ex: ['Cổng mạng RJ-45 trên máy để bàn.', 'Card Wi-Fi trong laptop. Laptop có cả hai loại thì có hai địa chỉ MAC.'],
    when: 'Máy nào muốn vào mạng cũng cần. Máy làm router cần ít nhất 2 card.', mix: 'Địa chỉ MAC gắn với card mạng, không gắn với cả cái máy.',
    exam: [['HK2 2024-2025', 'Máy tính làm Router cần bao nhiêu card mạng']], essay: ['e3g', 'e3c'] },
  { k: 'modem', name: 'Modem', vi: 'Điều chế và giải điều chế', icon: 'modem', layer: 'Tầng 1 (Physical)',
    what: 'Thiết bị đổi tín hiệu số của máy tính sang dạng truyền được trên đường điện thoại hoặc cáp truyền hình, và đổi ngược lại ở đầu kia.',
    how: ['Chiều gửi: điều chế (modulate).', 'Chiều nhận: giải điều chế (demodulate).'],
    ex: ['Modem ADSL dùng đường dây điện thoại.', 'Modem cáp dùng đường truyền hình cáp.'],
    when: 'Khi đường truyền của nhà cung cấp không phải là Ethernet.', mix: 'Hộp ở nhà thường gộp modem và router. Modem lo đổi tín hiệu, router lo chọn đường.', exam: [], essay: ['e3g'] },
  { k: 'gateway', name: 'Gateway', vi: 'Cổng chuyển đổi', icon: 'web', layer: 'Có thể tới tầng 7',
    what: 'Thiết bị hoặc phần mềm nối hai hệ thống dùng giao thức khác nhau và chuyển đổi giữa chúng.',
    how: ['Nhận dữ liệu theo giao thức bên này.', 'Chuyển thành dạng bên kia hiểu được rồi gửi tiếp.'],
    ex: ['Cổng nối điện thoại thường với điện thoại qua Internet.', 'Cổng gửi email thành tin nhắn SMS.'],
    when: 'Khi hai bên không dùng chung giao thức.', mix: '<b>Default gateway</b> là khái niệm khác: đó là địa chỉ IP cổng router mà máy gửi tới khi đích nằm ngoài mạng.', exam: [], essay: ['e3g'] },
];

// Đề cuối kỳ các năm hỏi gì. Cột theo YEARS, chuỗi rỗng là không hỏi.
const YEARS = ['2018-2019', '2019-2020', '2022-2023', '2023-2024', '2024-2025'];
const ASKED = [
  ['Các tầng OSI, TCP/IP', 'cau-1', 'layers', ['4 tầng dưới của OSI', '4 tầng dưới của OSI', '3 tầng trên của OSI', 'Tầng trên cùng của TCP/IP', 'So sánh tầng Application']],
  ['Thiết bị mạng', 'cau-3', 'devx', ['Router, ví dụ', 'Router, 2 ví dụ', 'Router Wifi, Access Point', 'Router cứng, mềm', 'Router cứng, mềm, số card']],
  ['Lớp IP, host hay vùng mạng', 'cau-4', 'cls', ['192.168.1.15/24', '192.186.10.10/24', '192.186.10.10/24', '203.100.10.10/24', '203.0.0.10/24']],
  ['Chia số mạng con tối đa', 'cau-4', 'drill', ['', 'Có', 'Có', 'Có', 'Có']],
  ['Chia đều và lập bảng', 'cau-4', 'even', ['4 mạng', '2 mạng', '2 mạng', '2 mạng', '2 mạng']],
  ['Nối các mạng con bằng thiết bị gì', 'cau-3', 'devx', ['4 phòng', '2 phòng', '2 phòng', '', '']],
  ['Dịch vụ cấp IP tự động (DHCP)', 'cau-2', 'svc', ['', '', '', 'Có', 'Có']],
  ['Chia theo số máy từng phòng', 'cau-4', 'vlsm', ['100, 60, 50', '60, 32, 25, 10', '80, 80, 40', '60, 80, 32', '70, 130']],
  ['Hỏi "có chia được không"', 'cau-4', 'vlsm', ['', '', 'Có', 'Có', 'Có']],
];

// Bộ giao thức theo slide bài 3
const PROTOS = [
  ['NetBEUI', 'IBM và Microsoft', 'Mạng LAN nhỏ và vừa, máy Windows đời cũ', 'Không', 'Đơn giản, nhanh trong một mạng. Không ra được mạng khác.'],
  ['IPX/SPX', 'Novell', 'Mạng Novell NetWare', 'Có', 'IPX lo chuyển gói (giống IP), SPX lo thứ tự và tin cậy (giống TCP).'],
  ['TCP/IP', 'Bắt nguồn từ ARPANET', 'Internet và hầu hết mạng ngày nay', 'Có', 'Nối được nhiều loại máy khác nhau, là chuẩn toàn cầu.'],
];

// Các lớp địa chỉ IP
const CLASSES = [
  ['A', '0', '1 đến 126', '255.0.0.0 (/8)', '126', '16.777.214', '10.0.0.0 đến 10.255.255.255'],
  ['B', '10', '128 đến 191', '255.255.0.0 (/16)', '16.384', '65.534', '172.16.0.0 đến 172.31.255.255'],
  ['C', '110', '192 đến 223', '255.255.255.0 (/24)', '2.097.152', '254', '192.168.0.0 đến 192.168.255.255'],
  ['D', '1110', '224 đến 239', 'Không có', 'Dùng cho multicast', 'Không gán cho máy', 'Không có'],
  ['E', '1111', '240 đến 255', 'Không có', 'Dự trữ', 'Không gán cho máy', 'Không có'],
];
const CIDR_DEMO = ['203.162.10.0/22', '192.168.1.77/26', '172.16.5.9/20', '10.1.2.0/24', '203.0.0.10/24'];

const VIDEOS = {
  1: [
    ['kwaZaAnS0lY', 'Kiến trúc phân tầng: Các mô hình OSI và TCP/IP', 'Mạng truyền thông IT', 'Tiếng Việt', '58:38', 'Kể được chức năng của từng tầng mà không nhìn tài liệu?'],
    ['vv4y_uOneC0', 'OSI Model Explained | OSI Animation', 'TechTerms', 'Tiếng Anh', '16:39', 'Header được thêm vào ở những tầng nào?'],
    ['uwoD5YsGACg', 'TCP vs UDP Comparison', 'PowerCert Animated Videos', 'Tiếng Anh', '4:37', 'Vì sao gọi video lại hợp với UDP?'],
  ],
  2: [
    ['YCxf2zS4lCs', 'DHCP là gì? Cách hoạt động của DHCP? Hiểu rõ trong 5 phút', 'TING 3S', 'Tiếng Việt', '5:10', 'Bốn bước DHCP là gì, bước nào phát quảng bá?'],
    ['8PAA03hpNxo', 'DNS là gì? DNS hoạt động như thế nào?', 'HOSTVN', 'Tiếng Việt', '5:09', 'Nếu DNS hỏng, vì sao gõ IP vẫn vào được?'],
    ['tOj8MSEIbfA', 'FTP, SFTP, TFTP Explained', 'PowerCert Animated Videos', 'Tiếng Anh', '7:54', 'FTP khác TFTP ở những điểm nào?'],
    ['hExRDVZHhig', 'SSL, TLS, HTTP, HTTPS Explained', 'PowerCert Animated Videos', 'Tiếng Anh', '6:31', 'HTTPS bảo vệ được điều gì so với HTTP?'],
  ],
  3: [
    ['1z0ULvg_pW8', 'Hub, Switch, & Router Explained', 'PowerCert Animated Videos', 'Tiếng Anh', '7:21', 'Vì sao switch riêng tư hơn hub?'],
    ['OxiY4yf6GGg', 'Wireless Access Point vs Wi-Fi Router', 'PowerCert Animated Videos', 'Tiếng Anh', '6:26', 'Khi nào chỉ cần Access Point là đủ?'],
    ['kDEX1HXybrU', 'What is a Firewall?', 'PowerCert Animated Videos', 'Tiếng Anh', '6:25', 'Firewall dựa vào những thông tin gì để chặn?'],
  ],
  4: [
    ['HjDbQmZvGMc', 'Các dạng bài tập chia mạng con (subnet), dạng 1', 'Dương Bình', 'Tiếng Việt', '24:13', 'Dừng video trước lời giải và tự làm trước.'],
    ['pWtRZ8HFrCI', 'Bài toán chia mạng con với phương pháp VLSM kèm lời giải chi tiết', 'Mạng truyền thông IT', 'Tiếng Việt', '22:34', 'Vì sao phải xếp phòng đông máy nhất trước?'],
    ['s_Ntt6eTn94', 'Subnet Mask - Explained', 'PowerCert Animated Videos', 'Tiếng Anh', '17:54', 'Bit 1 và bit 0 trong mask nói lên điều gì?'],
  ],
};

// Câu trắc nghiệm: đáp án đúng luôn đứng đầu, khi hiện ra trang sẽ xáo trộn.
const QUIZ = [
  // Câu 1
  { id: 'a1', c: 1, q: 'Tầng nào của OSI lo việc chọn đường đi cho gói tin qua nhiều mạng?', o: ['Network', 'Transport', 'Data Link', 'Session'], w: 'Định tuyến dựa trên địa chỉ IP là việc của tầng Network. Data Link chỉ chuyển trong một mạng.' },
  { id: 'a2', c: 1, q: 'Thứ tự tên gọi dữ liệu khi đi từ tầng 4 xuống tầng 1 là gì?', o: ['Segment, packet, frame, bit', 'Packet, segment, frame, bit', 'Frame, packet, segment, bit', 'Segment, frame, packet, bit'], w: 'Transport tạo segment, Network bọc thành packet, Data Link bọc thành frame, Physical phát ra bit.' },
  { id: 'a3', c: 1, q: 'Lớp Application của TCP/IP tương ứng với những tầng nào của OSI?', o: ['Application, Presentation, Session', 'Chỉ Application', 'Application và Presentation', 'Application, Presentation, Session, Transport'], w: 'TCP/IP gộp ba tầng trên cùng của OSI vào một lớp. Transport vẫn là một lớp riêng.' },
  { id: 'a4', c: 1, q: 'Mã hoá, nén và định dạng dữ liệu thuộc tầng nào của OSI?', o: ['Presentation', 'Session', 'Application', 'Transport'], w: 'Presentation lo cách biểu diễn thông tin để hai bên hiểu nhau.' },
  { id: 'a5', c: 1, q: 'Phát biểu nào đúng về UDP?', o: ['Không thiết lập kết nối và không tự gửi lại gói bị mất', 'Bắt tay ba bước trước khi gửi', 'Đảm bảo dữ liệu tới đúng thứ tự', 'Nằm ở tầng Network'], w: 'UDP thuộc Transport, gửi thẳng và không báo nhận. Bù lại nó nhẹ và nhanh.' },
  { id: 'a6', c: 1, q: 'Lớp Network Access của TCP/IP tương ứng với tầng nào của OSI?', o: ['Data Link và Physical', 'Chỉ Physical', 'Network và Data Link', 'Chỉ Data Link'], w: 'Lớp này lo giao tiếp với đường truyền, gộp tầng 2 và tầng 1.' },
  { id: 'a7', c: 1, q: 'Bên nhận phát hiện frame Ethernet bị lỗi ở tầng nào, và làm gì với nó?', o: ['Data Link, loại bỏ frame', 'Physical, tự sửa bit', 'Network, gửi lại gói', 'Transport, đổi số cổng'], w: 'Data Link kiểm tra FCS ở cuối frame. Frame lỗi bị bỏ, việc gửi lại (nếu có) do tầng trên như TCP lo.' },
  { id: 'a8', c: 1, q: 'Số cổng (port) dùng để làm gì?', o: ['Xác định ứng dụng nào trên máy nhận dữ liệu', 'Xác định máy nào trong mạng', 'Xác định card mạng', 'Xác định đường đi giữa các router'], w: 'IP xác định máy, MAC xác định card mạng, còn port xác định ứng dụng.' },
  { id: 'a9', c: 1, q: 'Giao thức nào không hỗ trợ định tuyến, nên chỉ dùng được trong một mạng LAN?', o: ['NetBEUI', 'IPX/SPX', 'TCP/IP', 'IP'], w: 'NetBEUI không có địa chỉ mạng để router dựa vào. IPX/SPX và TCP/IP đều định tuyến được.' },
  { id: 'a10', c: 1, q: 'RIP là giao thức dùng để làm gì?', o: ['Các router trao đổi thông tin đường đi với nhau', 'Cấp địa chỉ IP cho máy', 'Truyền tập tin', 'Tìm địa chỉ MAC'], w: 'RIP là giao thức định tuyến động. Router nhờ nó mà tự học được đường tới các mạng ở xa.' },
  // Câu 2
  { id: 'b1', c: 2, q: 'Gõ địa chỉ IP thì vào được trang web, gõ tên miền thì không. Dịch vụ nào có khả năng hỏng nhất?', o: ['DNS', 'DHCP', 'HTTP', 'FTP'], w: 'Vào được bằng IP chứng tỏ đường mạng và web server đều ổn. Chỉ bước đổi tên thành IP bị hỏng.' },
  { id: 'b2', c: 2, q: 'Bốn bước của DHCP theo đúng thứ tự là gì?', o: ['Discover, Offer, Request, ACK', 'Request, Offer, Discover, ACK', 'Discover, Request, Offer, ACK', 'Offer, Discover, ACK, Request'], w: 'Ghi nhớ chữ DORA: tìm server, đề nghị, xin dùng, xác nhận.' },
  { id: 'b3', c: 2, q: 'Vì sao gói DHCP Discover phải gửi quảng bá?', o: ['Máy mới chưa có IP và chưa biết DHCP server ở đâu', 'Để gửi nhanh hơn', 'Vì DHCP chạy trên TCP', 'Để router chuyển sang mạng khác'], w: 'Chưa biết địa chỉ server thì chỉ còn cách hỏi tất cả mọi máy trong mạng. DHCP chạy trên UDP.' },
  { id: 'b4', c: 2, q: 'FTP dùng hai kết nối riêng để làm gì?', o: ['Một cho lệnh điều khiển, một cho dữ liệu', 'Một để tải lên, một để tải về', 'Một cho client, một cho server', 'Một kết nối chính, một dự phòng'], w: 'Cổng 21 dành cho lệnh. Dữ liệu đi trên kết nối thứ hai (cổng 20 ở chế độ active).' },
  { id: 'b5', c: 2, q: 'TFTP khác FTP ở điểm nào?', o: ['Chạy trên UDP, không đăng nhập, không liệt kê được thư mục', 'Chạy trên TCP và có mã hoá', 'Chỉ dùng để gửi thư', 'Có nhiều chức năng hơn FTP'], w: 'TFTP được lược bớt chức năng để nhẹ hơn, dùng UDP cổng 69.' },
  { id: 'b6', c: 2, q: 'Giao thức nào chuyển thư từ mail server này sang mail server khác?', o: ['SMTP', 'POP3', 'IMAP', 'HTTP'], w: 'SMTP đẩy thư đi. POP3 và IMAP để người nhận lấy thư về.' },
  { id: 'b7', c: 2, q: 'HTTPS khác HTTP ở điểm cốt lõi nào?', o: ['Dữ liệu được mã hoá bằng TLS', 'Tải trang bằng FTP', 'Không cần DNS', 'Luôn nhanh hơn'], w: 'HTTPS là HTTP bên trong kênh TLS, cổng mặc định 443.' },
  { id: 'b8', c: 2, q: 'Máy A muốn gửi cho một máy ở mạng khác. Nó dùng ARP để tìm địa chỉ MAC của ai?', o: ['Default gateway', 'Máy đích', 'DNS server', 'Switch'], w: 'ARP chỉ hoạt động trong một mạng. Muốn ra mạng khác, frame phải đưa cho gateway trước.' },
  { id: 'b9', c: 2, q: 'Mang laptop từ nhà tới trường và nối vào Wi-Fi của trường. Điều gì xảy ra với địa chỉ của máy?', o: ['Địa chỉ IP đổi, địa chỉ MAC ghi trong card mạng không đổi', 'Địa chỉ MAC đổi, địa chỉ IP không đổi', 'Cả hai đều không đổi', 'Tên miền của máy đổi thành địa chỉ IP'], w: 'IP cho biết máy đang ở mạng nào nên đổi theo nơi kết nối, thường do DHCP cấp lại. MAC gắn với card mạng. Một số điện thoại, laptop đời mới có thể dùng MAC ngẫu nhiên thay cho MAC gốc khi nối Wi-Fi.' },
  { id: 'b10', c: 2, q: 'Vì sao nên dùng SSH thay cho Telnet?', o: ['SSH mã hoá dữ liệu, Telnet gửi cả mật khẩu ở dạng đọc được', 'SSH chạy trên UDP nên nhanh hơn', 'Telnet chỉ dùng được trong mạng LAN', 'SSH không cần đăng nhập'], w: 'Cả hai đều chạy trên TCP và đều cần đăng nhập. Khác nhau ở chỗ SSH (cổng 22) có mã hoá, Telnet (cổng 23) thì không.' },
  { id: 'b11', c: 2, q: 'Máy A gửi gói tin cho máy B ở mạng khác. Khi rời máy A, gói tin mang địa chỉ đích nào?', o: ['IP của B, MAC của gateway', 'IP của gateway, MAC của B', 'IP của B, MAC của B', 'IP của gateway, MAC của gateway'], w: 'IP đích luôn là nơi đến cuối cùng. MAC đích chỉ là chặng kế tiếp, ở đây là cổng router.' },
  { id: 'b12', c: 2, q: 'Proxy ARP là gì?', o: ['Router trả lời ARP thay cho máy ở mạng khác, bằng MAC của chính nó', 'Máy chủ lưu sẵn mọi địa chỉ MAC trên Internet', 'Cách DHCP cấp địa chỉ MAC', 'Switch phát tràn khi bảng MAC trống'], w: 'Nhờ đó máy không dùng gateway vẫn gửi được gói tin qua router. Cách chuẩn vẫn là đặt đúng default gateway.' },
  // Câu 3
  { id: 'b13', c: 2, q: 'Client nằm sau tường lửa chặn mọi kết nối từ ngoài vào. Nên dùng FTP chế độ nào?', o: ['Bị động (passive)', 'Chủ động (active)', 'Cả hai đều không được', 'Chế độ nào cũng như nhau'], w: 'Ở chế độ bị động, client mở cả hai kết nối từ trong ra ngoài. Ở chế độ chủ động, server nối ngược vào client nên bị chặn.' },
  { id: 'b14', c: 2, q: 'DHCP server ở mạng khác với máy con. Cần thêm gì để máy con vẫn xin được IP?', o: ['Router cấu hình DHCP relay', 'Đổi switch thành hub', 'Một DNS server', 'Bật Proxy ARP'], w: 'Router không chuyển gói quảng bá Discover. Relay nhận gói đó rồi gửi thẳng tới DHCP server.' },
  { id: 'b15', c: 2, q: 'Proxy server làm gì?', o: ['Đứng giữa client và Internet, gửi yêu cầu thay cho client', 'Đổi tên miền thành IP', 'Cấp IP cho client', 'Tìm địa chỉ MAC của gateway'], w: 'Nhờ đứng giữa, proxy lọc được nội dung, lưu đệm trang hay dùng và che địa chỉ IP nội bộ.' },
  { id: 'b16', c: 2, q: 'Secondary DNS server khác Primary ở điểm nào?', o: ['Giữ bản sao dữ liệu lấy từ Primary, để dự phòng và chia tải', 'Chỉ dùng cho mạng LAN', 'Không trả lời truy vấn', 'Là nơi sửa bản ghi gốc'], w: 'Bản gốc được sửa ở Primary, sau đó Secondary sao chép về.' },
  { id: 'c1', c: 3, q: 'Phòng máy dùng hub, 20 máy cùng tải file thì rất chậm. Thay bằng thiết bị nào là hợp lý nhất?', o: ['Switch', 'Repeater', 'Thêm một hub nữa', 'Modem'], w: 'Hub khiến mọi máy chung một miền đụng độ. Switch cho mỗi cổng một miền riêng và chỉ gửi tới đúng máy.' },
  { id: 'c2', c: 3, q: 'Switch mới bật lên, bảng MAC còn trống. Nó nhận frame gửi cho máy B thì làm gì?', o: ['Phát ra mọi cổng trừ cổng vừa nhận', 'Bỏ frame', 'Gửi cho router', 'Trả frame lại máy gửi'], w: 'Chưa biết B ở cổng nào thì switch phải phát tràn (flood). Khi B trả lời, switch sẽ học được cổng của B.' },
  { id: 'c3', c: 3, q: 'Switch học địa chỉ MAC từ đâu?', o: ['Địa chỉ MAC nguồn của frame nhận được', 'Địa chỉ MAC đích của frame', 'Địa chỉ IP nguồn', 'Người quản trị phải nhập tay'], w: 'Frame từ A đi vào cổng 1 thì A chắc chắn nằm ở cổng 1. Địa chỉ đích không nói lên điều đó.' },
  { id: 'c4', c: 3, q: 'Hai phòng máy ở hai mạng con khác nhau, mỗi phòng đã có switch. Cần thêm thiết bị gì để hai phòng liên lạc được?', o: ['Router', 'Hub', 'Repeater', 'Access Point'], w: 'Khác mạng thì cần thiết bị tầng 3. Switch layer 3 cũng làm được.' },
  { id: 'c5', c: 3, q: 'Khi gói tin đi qua một router (không dùng NAT), điều gì xảy ra?', o: ['Địa chỉ MAC thay đổi, địa chỉ IP giữ nguyên', 'Địa chỉ IP thay đổi, địa chỉ MAC giữ nguyên', 'Cả hai đều giữ nguyên', 'Cả hai đều thay đổi'], w: 'Router gỡ frame cũ và tạo frame mới cho chặng kế tiếp nên MAC đổi. IP nguồn và đích giữ nguyên từ đầu tới cuối.' },
  { id: 'c6', c: 3, q: 'Dùng máy tính để bàn làm router nối mạng trong phòng với mạng bên ngoài thì cần ít nhất mấy card mạng?', o: ['2', '1', '3', '4'], w: 'Mỗi mạng một card. Đây là router mềm vì chức năng định tuyến do phần mềm trên máy thực hiện.' },
  { id: 'c7', c: 3, q: 'Thiết bị nào chặn được gói tin quảng bá, không cho lan sang mạng khác?', o: ['Router', 'Hub', 'Switch', 'Repeater'], w: 'Mỗi cổng router là một miền quảng bá riêng. Hub và switch đều chuyển tiếp quảng bá.' },
  { id: 'c8', c: 3, q: 'Nhà đã có router, chỉ cần phủ sóng Wi-Fi thêm cho tầng 3. Thiết bị phù hợp là gì?', o: ['Access Point', 'Thêm một Router Wifi chạy chế độ router', 'Hub', 'Firewall'], w: 'Access Point chỉ mở rộng mạng sẵn có. Gắn thêm router sẽ tạo ra một mạng riêng và dễ gây NAT hai lần.' },
  { id: 'c9', c: 3, q: 'Hub khác Repeater ở điểm nào?', o: ['Hub giống một repeater có nhiều cổng', 'Hub đọc địa chỉ MAC, repeater thì không', 'Hub ở tầng 3, repeater ở tầng 1', 'Repeater có nhiều cổng hơn hub'], w: 'Cả hai đều ở tầng 1 và không đọc địa chỉ. Repeater thường có 2 cổng, hub có nhiều cổng.' },
  { id: 'c10', c: 3, q: 'Vì sao nói switch là một bridge nhiều cổng?', o: ['Cả hai cùng ở tầng 2 và chuyển frame dựa vào địa chỉ MAC', 'Cả hai cùng khuếch đại tín hiệu ở tầng 1', 'Cả hai cùng định tuyến bằng địa chỉ IP', 'Cả hai cùng phát sóng Wi-Fi'], w: 'Bridge thường chỉ có 2 cổng nối hai đoạn mạng. Switch làm việc đó với nhiều cổng và nhanh hơn nhờ phần cứng.' },
  { id: 'c11', c: 3, q: 'Địa chỉ MAC được ghi sẵn ở đâu?', o: ['Trong card mạng', 'Trong hệ điều hành', 'Trong DHCP server', 'Trong dây cáp'], w: 'Mỗi card mạng có một địa chỉ MAC 48 bit do nhà sản xuất ghi. Máy có hai card thì có hai địa chỉ MAC.' },
  { id: 'c12', c: 3, q: 'Thiết bị nào đổi tín hiệu số của máy tính sang dạng truyền được trên đường điện thoại?', o: ['Modem', 'Switch', 'Router', 'Bridge'], w: 'Modem là viết tắt của modulator và demodulator, tức điều chế và giải điều chế. Hộp "modem ADSL" ở nhà thường gộp cả modem, router và switch.' },
  // Câu 4
  { id: 'c13', c: 3, q: 'Firewall lọc gói (packet filtering) không làm được việc nào?', o: ['Chặn theo nội dung trang web', 'Chặn theo địa chỉ IP nguồn', 'Chặn theo số cổng', 'Chặn theo giao thức TCP hoặc UDP'], w: 'Loại này chỉ đọc header ở tầng 3 và 4. Muốn xét nội dung phải dùng cổng ứng dụng (proxy).' },
  { id: 'c14', c: 3, q: 'Điểm nào Router làm được mà Bridge thì không?', o: ['Nối hai mạng IP khác nhau và chọn đường đi', 'Đọc địa chỉ MAC', 'Nối hai đoạn mạng LAN', 'Lọc bớt frame không cần chuyển'], w: 'Bridge ở tầng 2, chỉ nối các đoạn của cùng một mạng. Router ở tầng 3, dựa vào IP để định tuyến.' },
  { id: 'd1', c: 4, q: 'Một phòng có 32 máy cần mạng con nhỏ nhất là gì?', o: ['/26', '/27', '/28', '/25'], w: '/27 có 32 địa chỉ nhưng chỉ dùng được 30, vì phải trừ địa chỉ mạng và broadcast. Đây là bẫy rất hay gặp.' },
  { id: 'd2', c: 4, q: 'Chia 192.168.1.0/24 thành 4 mạng con bằng nhau thì prefix mới là bao nhiêu?', o: ['/26', '/27', '/28', '/25'], w: '4 = 2², mượn 2 bit, nên 24 + 2 = 26.' },
  { id: 'd3', c: 4, q: 'Địa chỉ 192.168.1.64/26 là địa chỉ gì?', o: ['Địa chỉ mạng', 'Địa chỉ host', 'Địa chỉ broadcast', 'Địa chỉ loopback'], w: 'Bước nhảy của /26 là 64, nên 64 là đầu khối: toàn bộ bit host bằng 0.' },
  { id: 'd4', c: 4, q: 'Subnet mask của /28 là gì?', o: ['255.255.255.240', '255.255.255.224', '255.255.255.248', '255.255.255.192'], w: '/28 còn 4 bit host, khối 16 địa chỉ, 256 − 16 = 240.' },
  { id: 'd5', c: 4, q: 'Địa chỉ 192.186.10.10 là địa chỉ gì?', o: ['Lớp C, công cộng', 'Lớp C, dùng riêng', 'Lớp B, công cộng', 'Lớp B, dùng riêng'], w: 'Đọc kỹ: 192.186 khác 192.168. Chỉ dải 192.168.0.0 đến 192.168.255.255 mới là địa chỉ dùng riêng của lớp C.' },
  { id: 'd6', c: 4, q: 'Có một dải /24 cho hai phòng: 70 máy và 130 máy, mỗi phòng một mạng con. Chia được không?', o: ['Không, vì phòng 130 máy đã cần trọn một /24', 'Được, vì 70 + 130 = 200 < 254', 'Được, mỗi phòng một /25', 'Không, vì /24 chỉ có 128 địa chỉ'], w: 'Khối địa chỉ phải là luỹ thừa của 2. 130 máy cần khối 256, 70 máy cần khối 128, tổng 384 > 256.' },
  { id: 'd7', c: 4, q: 'Khi chia mạng con không bằng nhau (VLSM), nên xếp phòng nào trước?', o: ['Phòng nhiều máy nhất', 'Phòng ít máy nhất', 'Theo số phòng', 'Thứ tự nào cũng luôn được'], w: 'Khối lớn phải bắt đầu ở bội số của chính nó. Xếp khối lớn trước thì các khối nhỏ sau tự động nằm đúng ranh giới.' },
  { id: 'd8', c: 4, q: 'Đường nối giữa hai router thường dùng mạng con nào?', o: ['/30', '/24', '/28', '/26'], w: 'Đường nối chỉ có 2 đầu, cần 2 địa chỉ host. /30 có đúng 2 địa chỉ dùng được.' },
  { id: 'd9', c: 4, q: '203.162.10.0/22 là địa chỉ gì?', o: ['Địa chỉ của một host', 'Địa chỉ mạng', 'Địa chỉ broadcast', 'Địa chỉ không hợp lệ'], w: 'Với /22, bước nhảy ở octet thứ ba là 4, nên mạng bắt đầu ở 203.162.8.0. Số 10 nằm giữa khối 8 đến 11. Octet cuối bằng 0 không đủ để kết luận là địa chỉ mạng.' },
  { id: 'd10', c: 4, q: 'Cần chia một mạng thành 7 mạng con bằng nhau thì phải mượn mấy bit?', o: ['3', '2', '4', '7'], w: '2² = 4 chưa đủ, 2³ = 8 ≥ 7. Mượn 3 bit được 8 mạng con, dùng 7 và dư 1.' },
  { id: 'd11', c: 4, q: 'Địa chỉ có octet đầu viết ở dạng nhị phân là 10xxxxxx thuộc lớp nào?', o: ['Lớp B', 'Lớp A', 'Lớp C', 'Lớp D'], w: 'Bit đầu là 0 thì lớp A, 10 thì lớp B, 110 thì lớp C, 1110 thì lớp D. Vì vậy lớp B chạy từ 128 đến 191.' },
  { id: 'd12', c: 4, q: 'Một công ty cần 300 địa chỉ trong một mạng. CIDR cho phép cấp khối nào vừa nhất?', o: ['/23', '/24', '/22', 'Một mạng lớp B (/16)'], w: '/24 chỉ có 254 host. /23 có 510 host là vừa. Nếu chỉ được chọn theo lớp thì phải lấy cả lớp B với 65.534 host, rất lãng phí.' },
  { id: 'd13', c: 4, q: 'Bảng định tuyến có 203.162.8.0/22 và 203.162.10.0/24. Gói tin tới 203.162.10.5 đi theo dòng nào?', o: ['203.162.10.0/24, vì prefix dài hơn', '203.162.8.0/22, vì mạng lớn hơn', 'Dòng nào đứng trước', 'Cả hai dòng cùng lúc'], w: 'Cả hai dòng đều khớp. CIDR chọn dòng khớp prefix dài nhất, tức là dòng cụ thể nhất.' },
  { id: 'd14', c: 4, q: 'Địa chỉ 127.0.0.1 dùng để làm gì?', o: ['Máy tự gọi chính nó (loopback)', 'Quảng bá trong mạng', 'Địa chỉ mặc định của gateway', 'Địa chỉ dùng riêng lớp A'], w: 'Cả dải 127.0.0.0/8 dành cho loopback, nên lớp A chỉ tính tới 126. Ping 127.0.0.1 để thử xem TCP/IP trên máy có chạy không.' },
];

// ===== Câu tự luận =====
const ip = s => Net.parse(s);
const S = n => Net.str(n);
function ipTable(rows, nameHead = 'Mạng con') {
  return `<table class="stack ip"><thead><tr><th>${nameHead}</th><th>Địa chỉ mạng</th><th>Subnet mask</th><th>IP đầu</th><th>IP cuối</th><th>Broadcast</th><th>Số host</th></tr></thead><tbody>${rows.map(([n, b]) =>
    `<tr><td>${n}</td><td><b>${S(b.net)}/${b.p}</b></td><td>${S(b.mask)}</td><td>${S(b.first)}</td><td>${S(b.last)}</td><td>${S(b.bcast)}</td><td>${b.hosts}</td></tr>`).join('')}</tbody></table>`;
}
const splitTable = (base, p, q) => ipTable(Net.split(ip(base), p, q).map((b, i) => ['Mạng ' + (i + 1), b]));
const at = (name, s, p) => [name, Net.info(ip(s), p)];

const MAXSUB = `<p>Phần host còn 8 bit. Mỗi mạng con phải giữ lại ít nhất 2 bit host để có địa chỉ dùng được, nên mượn tối đa <b>6 bit</b>.</p>
<p>Số mạng con: 2⁶ = <b>64</b>, prefix mới là /30, mask 255.255.255.252. Số host mỗi mạng con: 2² − 2 = <b>2</b>.</p>
<p class="warn">Slide bài 5 ghi 2⁶ − 2 = 62 theo quy tắc cũ (bỏ mạng con đầu và cuối). Chuẩn hiện nay tính đủ 64. Khi làm bài nên viết: "64 mạng con; nếu theo quy tắc cũ bỏ mạng đầu và mạng cuối thì còn 62". Bạn nên hỏi thầy cô muốn dùng cách nào.</p>`;

const CIDR_TABLE = `<table class="stack"><thead><tr><th>Tiêu chí</th><th>Phân lớp A, B, C</th><th>CIDR</th></tr></thead><tbody>
<tr><td>Ranh giới mạng và host</td><td>Do các bit đầu của địa chỉ quyết định, chỉ có /8, /16, /24</td><td>Do prefix /n đi kèm quyết định, đặt ở bit nào cũng được</td></tr>
<tr><td>Router cần biết gì</td><td>Chỉ cần địa chỉ, mask được suy ra từ lớp</td><td>Địa chỉ và prefix (hoặc mask)</td></tr>
<tr><td>Cỡ mạng</td><td>254, 65.534 hoặc 16.777.214 host</td><td>Mọi luỹ thừa của 2, trừ 2 địa chỉ</td></tr>
<tr><td>Cần 300 host</td><td>Lớp C không đủ, phải lấy lớp B, bỏ phí hơn 65.000 địa chỉ</td><td>Cấp /23 có 510 host</td></tr>
<tr><td>Bảng định tuyến</td><td>Mỗi mạng một dòng, bảng phình to</td><td>Gộp nhiều mạng liền nhau thành một dòng</td></tr>
<tr><td>Chọn đường đi</td><td>So theo phần mạng của lớp</td><td>Chọn dòng khớp prefix dài nhất</td></tr>
<tr><td>Chia mạng con</td><td>Các mạng con trong một mạng phải cùng mask</td><td>Mỗi mạng con một mask riêng (VLSM)</td></tr>
<tr><td>Giao thức định tuyến</td><td>RIP phiên bản 1, IGRP: không gửi kèm mask</td><td>RIP phiên bản 2, OSPF, EIGRP, BGP-4: có gửi kèm mask</td></tr>
<tr><td>Thời kỳ</td><td>Từ 1981, nay không còn dùng để định tuyến</td><td>Từ 1993 tới nay</td></tr></tbody></table>`;
const PROTO_TABLE = `<table class="stack"><thead><tr><th>Giao thức</th><th>Nguồn gốc</th><th>Dùng ở đâu</th><th>Định tuyến</th><th>Đặc điểm</th></tr></thead><tbody>${PROTOS.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`;

const ESSAY = [
  { id: 'e1a', c: 1, src: 'Đề 2018-2019 và 2019-2020', t: 'Trình bày vai trò, hoạt động và các thông tin chính được xử lý trong 4 tầng dưới cùng của mô hình OSI.',
    k: ['Nêu đúng tên và thứ tự: Transport, Network, Data Link, Physical', 'Transport: truyền giữa hai ứng dụng, chia nhỏ và đánh số, TCP/UDP, số cổng', 'Network: địa chỉ IP, định tuyến, router', 'Data Link: frame, địa chỉ MAC, phát hiện lỗi, switch', 'Physical: truyền bit, đặc tính điện và cáp', 'Nêu đúng đơn vị dữ liệu: segment, packet, frame, bit'],
    a: `<ul><li><b>Transport (4):</b> chuyển dữ liệu giữa hai ứng dụng ở hai đầu. Chia dữ liệu thành segment, đánh số thứ tự, ghép lại ở bên nhận. Dùng số cổng để phân biệt ứng dụng. TCP có kiểm soát lỗi và gửi lại, UDP thì không.</li>
<li><b>Network (3):</b> dùng địa chỉ logic IP để chọn đường và chuyển packet qua nhiều mạng. Thiết bị tiêu biểu: router. Giao thức: IP, ICMP.</li>
<li><b>Data Link (2):</b> đóng packet thành frame, thêm địa chỉ MAC nguồn, đích và phần kiểm lỗi FCS. Chuyển frame trong một mạng, loại bỏ frame lỗi. Thiết bị: switch, bridge.</li>
<li><b>Physical (1):</b> truyền dòng bit trên cáp hoặc sóng. Quy định điện áp, đầu nối, cự ly, tốc độ. Thiết bị: hub, repeater.</li></ul>` },
  { id: 'e1b', c: 1, src: 'Đề 2022-2023', t: 'Trình bày vai trò, cơ chế hoạt động của 3 tầng trên cùng của mô hình OSI.',
    k: ['Nêu đúng ba tầng: Application, Presentation, Session', 'Application: giao tiếp giữa ứng dụng và mạng, có ví dụ giao thức', 'Presentation: định dạng, mã hoá, nén, có ví dụ', 'Session: thiết lập, quản lý, kết thúc phiên', 'Mô tả được luồng dữ liệu khi gửi (7 xuống 5) và khi nhận (5 lên 7)'],
    a: `<ul><li><b>Application (7):</b> cung cấp giao tiếp giữa chương trình ứng dụng và mạng. Ví dụ HTTP, FTP, SMTP, Telnet.</li>
<li><b>Presentation (6):</b> đảm bảo dạng biểu diễn để hai hệ thống hiểu nhau: mã hoá, giải mã, nén, định dạng. Ví dụ ASCII, JPEG, GIF, MPEG.</li>
<li><b>Session (5):</b> thiết lập, quản lý và kết thúc phiên trao đổi giữa hai ứng dụng.</li></ul>
<p><b>Cơ chế:</b> khi gửi, Application tạo dữ liệu, Presentation chuyển sang dạng chung, Session gắn vào một phiên rồi đưa xuống Transport. Khi nhận thì làm ngược lại.</p>` },
  { id: 'e1c', c: 1, src: 'Đề HK1 2023-2024', t: 'Trình bày vai trò, cơ chế hoạt động của tầng trên cùng của mô hình TCP/IP. Tầng này tương ứng các tầng nào trong mô hình OSI? Trình bày các tầng đó.',
    k: ['Nêu đúng: lớp Application', 'Vai trò: cung cấp dịch vụ mạng cho ứng dụng, có ví dụ giao thức', 'Cơ chế: client gửi yêu cầu, server trả lời, chạy trên TCP hoặc UDP', 'Tương ứng tầng 7, 6, 5 của OSI', 'Nêu chức năng của từng tầng 7, 6, 5'],
    a: `<p>Tầng trên cùng của TCP/IP là <b>Application</b>. Nó cung cấp các dịch vụ mạng cho chương trình ứng dụng: HTTP (web), FTP (tập tin), SMTP (thư), DNS (tên miền), DHCP (cấp IP).</p>
<p><b>Cơ chế:</b> phần lớn theo mô hình client/server. Client gửi yêu cầu, server trả lời. Dữ liệu được đưa xuống lớp Transport, dùng TCP hoặc UDP với số cổng tương ứng.</p>
<p>Lớp này gộp ba tầng của OSI: <b>Application</b> (giao tiếp ứng dụng với mạng), <b>Presentation</b> (mã hoá, nén, định dạng) và <b>Session</b> (quản lý phiên).</p>` },
  { id: 'e1d', c: 1, src: 'Đề HK2 2024-2025', t: 'So sánh ngắn gọn tầng Application trong mô hình TCP/IP và mô hình OSI (vị trí, chức năng, giao thức và các điểm đặc trưng).',
    k: ['Vị trí: lớp 4 trên 4 của TCP/IP, tầng 7 trên 7 của OSI', 'Chức năng: TCP/IP gộp cả trình bày và phiên, OSI tách riêng', 'Giống nhau: đều gần người dùng nhất, đều cung cấp dịch vụ mạng cho ứng dụng', 'Giao thức: nêu ví dụ đúng', 'Đặc trưng: OSI là mô hình tham chiếu, TCP/IP là mô hình dùng thực tế'],
    a: `<table class="stack"><thead><tr><th>Tiêu chí</th><th>TCP/IP</th><th>OSI</th></tr></thead><tbody>
<tr><td>Vị trí</td><td>Lớp trên cùng, lớp 4 trong 4 lớp</td><td>Tầng trên cùng, tầng 7 trong 7 tầng</td></tr>
<tr><td>Chức năng</td><td>Gồm cả giao tiếp ứng dụng, định dạng, mã hoá và quản lý phiên</td><td>Chỉ lo giao tiếp giữa ứng dụng và mạng. Định dạng do tầng 6, phiên do tầng 5</td></tr>
<tr><td>Nằm ngay trên</td><td>Transport</td><td>Presentation</td></tr>
<tr><td>Giao thức</td><td>HTTP, FTP, SMTP, DNS, DHCP</td><td>Thường xếp các giao thức trên vào tầng 7 để đối chiếu</td></tr>
<tr><td>Đặc trưng</td><td>Gọn, gắn với các giao thức chạy thật trên Internet</td><td>Mô hình tham chiếu, phân chia rõ để học và phân tích lỗi</td></tr></tbody></table>
<p><b>Giống nhau:</b> đều là tầng gần người dùng nhất và cung cấp dịch vụ mạng cho ứng dụng.</p>` },
  { id: 'e1e', c: 1, src: 'Câu tự soạn', t: 'So sánh TCP và UDP. Cho ví dụ ứng dụng phù hợp với từng giao thức và giải thích vì sao.',
    k: ['Cùng thuộc tầng Transport và cùng dùng số cổng', 'Kết nối: TCP có bắt tay ba bước, UDP không', 'Tin cậy: TCP có ACK, gửi lại, giữ thứ tự, UDP không', 'Chi phí: header TCP ít nhất 20 byte, UDP 8 byte', 'Ví dụ đúng và có giải thích'],
    a: `<table class="stack"><thead><tr><th>Tiêu chí</th><th>TCP</th><th>UDP</th></tr></thead><tbody>
<tr><td>Kết nối</td><td>Có, bắt tay ba bước</td><td>Không</td></tr><tr><td>Tin cậy</td><td>Có ACK, gửi lại, đúng thứ tự</td><td>Không đảm bảo</td></tr>
<tr><td>Header</td><td>Ít nhất 20 byte</td><td>8 byte</td></tr><tr><td>Hợp với</td><td>Web, thư, tải tập tin: thiếu một byte là hỏng</td><td>Gọi thoại, video trực tiếp, truy vấn DNS: cần nhanh, chịu được mất ít gói</td></tr></tbody></table>` },
  { id: 'e1f', c: 1, src: 'Câu tự soạn theo slide bài 3', t: 'Giao thức mạng là gì? So sánh NetBEUI, IPX/SPX và TCP/IP.',
    k: ['Định nghĩa: tập hợp quy tắc về cách truyền nhận thông tin giữa các máy', 'NetBEUI: của IBM và Microsoft, cho LAN nhỏ, không định tuyến được', 'IPX/SPX: của Novell, định tuyến được', 'TCP/IP: chuẩn của Internet, nối được nhiều loại máy', 'Giải thích vì sao TCP/IP phổ biến nhất'],
    a: () => `<p><b>Giao thức</b> là tập hợp các quy tắc, thoả thuận về cấu trúc dữ liệu và cách truyền nhận thông tin giữa các máy tính và thiết bị trên mạng. Hai bên phải theo cùng giao thức thì mới hiểu nhau.</p>${PROTO_TABLE}
<p><b>TCP/IP phổ biến nhất</b> vì là chuẩn mở, định tuyến được qua nhiều mạng, chạy trên mọi loại máy, và là nền tảng của Internet.</p>` },
  { id: 'e2a', c: 2, src: 'Câu tự soạn theo cấu trúc đề mới', t: 'Trình bày ý nghĩa và chức năng của các dịch vụ HTTP, FTP, DNS, DHCP.',
    k: ['HTTP: truyền trang web, mô hình client/server', 'FTP: tải lên và tải về tập tin', 'DNS: đổi tên miền thành địa chỉ IP', 'DHCP: tự động cấp IP, mask, gateway, DNS', 'Có ví dụ hoặc số cổng minh hoạ'],
    a: `<ul><li><b>HTTP</b> (TCP 80): giao thức client/server của web. Trình duyệt yêu cầu, web server trả về trang HTML, hình ảnh. HTTPS (cổng 443) là bản có mã hoá.</li>
<li><b>FTP</b> (TCP 21, 20): truyền tập tin giữa client và server, tải lên hoặc tải về, giữa các hệ điều hành khác nhau.</li>
<li><b>DNS</b> (UDP/TCP 53): phân giải tên miền thành địa chỉ IP, nhờ đó người dùng chỉ cần nhớ tên.</li>
<li><b>DHCP</b> (UDP 67, 68): tự động cấp địa chỉ IP, subnet mask, gateway, DNS. Tránh cấu hình tay và tránh trùng địa chỉ.</li></ul>` },
  { id: 'e2b', c: 2, src: 'Đề 2023-2024 và 2024-2025 (câu 4d)', t: 'Cho biết dịch vụ gán IP tự động cho các máy trong 2 mạng con đã chia và trình bày chức năng của dịch vụ đó. Với 2 mạng con, cần bao nhiêu thiết bị có chức năng gán IP tự động?',
    k: ['Nêu đúng dịch vụ DHCP', 'Chức năng: cấp IP, subnet mask, gateway, DNS', 'Mô tả 4 bước Discover, Offer, Request, ACK', 'Giải thích quảng bá không đi qua router', 'Kết luận có điều kiện: 1 nếu có DHCP relay hoặc router cấp cho cả hai mạng, ngược lại 2'],
    a: `<p>Dịch vụ là <b>DHCP</b>. Nó tự động cấp địa chỉ IP, subnet mask, default gateway và DNS qua bốn bước Discover, Offer, Request, ACK.</p>
<p><b>Số thiết bị:</b> gói Discover là gói quảng bá, và router không chuyển quảng bá sang mạng khác. Vì vậy:</p>
<ul><li>Tối thiểu <b>1</b> thiết bị, nếu router được cấu hình chuyển tiếp DHCP (DHCP relay), hoặc chính router nối cả hai mạng làm DHCP server. Khi đó tạo 2 dải cấp phát (scope), mỗi mạng con một dải.</li>
<li>Cần <b>2</b> thiết bị, mỗi mạng con một cái, nếu không có relay.</li></ul>
<p>Nên viết cả hai trường hợp kèm lý do. Đáp án chỉ ghi một con số dễ mất điểm.</p>` },
  { id: 'e2c', c: 2, src: 'Câu tự soạn', t: 'Mô tả quá trình từ lúc gõ www.example.com tới khi trang web hiện ra. Dịch vụ nào tham gia ở mỗi bước?',
    k: ['DNS đổi tên miền thành IP', 'ARP tìm MAC của gateway', 'TCP bắt tay ba bước tới cổng 80 hoặc 443', 'HTTP gửi yêu cầu và nhận trả lời', 'Nhắc tới DHCP đã cấp cấu hình IP từ trước'],
    a: `<ol><li>Máy đã có IP, gateway, DNS nhờ <b>DHCP</b> (hoặc cấu hình tay).</li><li>Hỏi <b>DNS</b> để lấy IP của www.example.com.</li><li>IP đích thuộc mạng khác nên gửi qua gateway. Dùng <b>ARP</b> để biết MAC của gateway.</li><li>Bắt tay ba bước <b>TCP</b> với web server, cổng 80 hoặc 443.</li><li>Gửi yêu cầu <b>HTTP</b> GET, server trả về 200 OK kèm HTML.</li><li>Trình duyệt tải tiếp hình ảnh, CSS và hiển thị trang.</li></ol>` },
  { id: 'e2d', c: 2, src: 'Câu tự soạn theo slide bài 3', t: 'DNS là gì? Trình bày quá trình phân giải một tên miền thành địa chỉ IP.',
    k: ['DNS là hệ thống phân giải tên miền thành địa chỉ IP', 'Lý do cần: người nhớ tên, mạng cần địa chỉ IP', 'Máy hỏi DNS server đã cấu hình sẵn', 'Server chưa biết thì hỏi lên cấp cao hơn: gốc, .com, rồi máy chủ của tên miền', 'Kết quả được lưu tạm (cache) để trả lời nhanh lần sau'],
    a: `<p><b>DNS</b> (Domain Name System) là hệ thống phân giải tên miền thành địa chỉ IP, chạy trên cổng 53. Nhờ đó người dùng chỉ cần nhớ tên.</p>
<ol><li>Máy xem bộ nhớ tạm của mình. Chưa có thì hỏi DNS server đã cấu hình.</li><li>DNS server chưa biết thì hỏi máy chủ gốc, và được chỉ tới máy chủ quản lý đuôi .com.</li><li>Máy chủ .com chỉ tới máy chủ quản lý tên miền example.com.</li><li>Máy chủ này trả về địa chỉ IP.</li><li>DNS server trả kết quả cho máy và lưu tạm một thời gian.</li></ol>` },
  { id: 'e2e', c: 2, src: 'Câu tự soạn theo slide bài 3', t: 'Phân biệt SMTP, POP3 và IMAP. Mô tả đường đi của một lá thư điện tử.',
    k: ['SMTP dùng để gửi và chuyển thư giữa các mail server', 'POP3 và IMAP dùng để lấy thư về đọc', 'POP3 thường tải về máy, IMAP giữ thư trên server', 'Nêu đúng số cổng: 25, 110, 143', 'Mô tả đúng đường đi: người gửi, server gửi, server nhận, người nhận'],
    a: `<table class="stack"><thead><tr><th>Tiêu chí</th><th>SMTP</th><th>POP3</th><th>IMAP</th></tr></thead><tbody>
<tr><td>Việc</td><td>Gửi và chuyển thư</td><td>Lấy thư về máy</td><td>Đọc và quản lý thư trên server</td></tr>
<tr><td>Cổng</td><td>TCP 25</td><td>TCP 110</td><td>TCP 143</td></tr>
<tr><td>Thư nằm ở đâu</td><td>Chuyển tới server người nhận</td><td>Thường tải về rồi xoá trên server</td><td>Giữ trên server, đồng bộ nhiều thiết bị</td></tr></tbody></table>
<p><b>Đường đi:</b> người gửi dùng SMTP đẩy thư lên mail server của mình. Server này dùng SMTP chuyển sang mail server của người nhận. Người nhận dùng POP3 hoặc IMAP để đọc.</p>` },
  { id: 'e2f', c: 2, src: 'Câu tự soạn theo slide bài 3', t: 'So sánh FTP và TFTP.',
    k: ['Cùng dùng để truyền tập tin', 'FTP dùng TCP cổng 21 và 20, TFTP dùng UDP cổng 69', 'FTP có đăng nhập, TFTP không', 'FTP liệt kê được thư mục, TFTP không', 'Nêu trường hợp dùng từng loại'],
    a: `<table class="stack"><thead><tr><th>Tiêu chí</th><th>FTP</th><th>TFTP</th></tr></thead><tbody>
<tr><td>Giao thức vận chuyển</td><td>TCP, cổng 21 (lệnh) và 20 (dữ liệu, chế độ active)</td><td>UDP, cổng 69</td></tr>
<tr><td>Đăng nhập</td><td>Có</td><td>Không</td></tr><tr><td>Liệt kê thư mục</td><td>Có</td><td>Không</td></tr>
<tr><td>Tài nguyên cần</td><td>Nhiều hơn</td><td>Rất ít</td></tr>
<tr><td>Dùng khi</td><td>Tải tập tin nói chung</td><td>Nạp cấu hình, hệ điều hành cho router, switch trong mạng nội bộ</td></tr></tbody></table>
<p>TFTP chạy trên UDP nhưng tự có báo nhận cho từng khối dữ liệu, nên vẫn phát hiện được khối bị mất.</p>` },
  { id: 'e2i', c: 2, src: 'Câu tự soạn theo tài liệu VLE', t: 'FTP dùng hai kết nối nào? Phân biệt chế độ chủ động và bị động.',
    k: ['Kết nối điều khiển cổng 21, giữ suốt phiên', 'Kết nối dữ liệu mở khi truyền tập tin, xong thì đóng', 'Chủ động: server nối tới client', 'Bị động: client nối tới cổng do server báo', 'Nêu ảnh hưởng của tường lửa'],
    a: `<p>FTP chạy trên TCP theo mô hình client/server, dùng hai kết nối riêng:</p><ul><li><b>Điều khiển:</b> cổng 21 của server, chở lệnh và phản hồi, giữ suốt phiên.</li><li><b>Dữ liệu:</b> mở mỗi khi truyền tập tin hoặc liệt kê thư mục, xong thì đóng.</li></ul>
<table class="stack"><thead><tr><th>Tiêu chí</th><th>Chủ động (active)</th><th>Bị động (passive)</th></tr></thead><tbody>
<tr><td>Ai mở kết nối dữ liệu</td><td>Server</td><td>Client</td></tr><tr><td>Lệnh</td><td>PORT, client báo cổng đang chờ</td><td>PASV, server báo cổng đang chờ</td></tr>
<tr><td>Cổng dữ liệu của server</td><td>20</td><td>Một cổng ngẫu nhiên từ 1024 trở lên</td></tr>
<tr><td>Tường lửa</td><td>Phía client dễ chặn, vì là kết nối từ ngoài vào</td><td>Phía client cho qua, nhưng server phải mở một dải cổng</td></tr></tbody></table>` },
  { id: 'e2j', c: 2, src: 'Câu hỏi Lab 3', t: 'Trình bày nguyên lý hoạt động của DHCP. Nêu ưu điểm, nhược điểm và vai trò của DHCP relay.',
    k: ['Đúng thứ tự Discover, Offer, Request, ACK', 'Discover là quảng bá vì máy chưa có IP', 'Ưu điểm: tập trung, tránh trùng IP, đỡ cấu hình tay', 'Nhược điểm: không xác thực, server hỏng thì máy mới không có IP', 'Relay chuyển yêu cầu sang server ở mạng khác'],
    a: `<ol><li><b>Discover:</b> máy mới phát quảng bá để tìm DHCP server.</li><li><b>Offer:</b> server đề nghị một địa chỉ còn trống.</li><li><b>Request:</b> máy xin dùng địa chỉ đó.</li><li><b>ACK:</b> server xác nhận, cho thuê có thời hạn, kèm subnet mask, gateway và DNS.</li></ol>
<p><b>Ưu điểm:</b> quản lý IP tập trung, tránh trùng địa chỉ, máy chuyển mạng vẫn dùng được ngay.</p>
<p><b>Nhược điểm:</b> DHCP gốc không xác thực, nên một server giả có thể cấp sai gateway để nghe lén, hoặc kẻ xấu xin hết địa chỉ. Server hỏng thì máy mới không có IP.</p>
<p><b>DHCP relay:</b> router không chuyển gói quảng bá, nên khi server ở mạng khác, router (hoặc một máy) làm relay sẽ nhận yêu cầu và gửi thẳng tới server. Nhờ đó một server phục vụ được nhiều mạng con.</p>` },
  { id: 'e2k', c: 2, src: 'Câu tự soạn theo tài liệu VLE', t: 'Proxy server là gì? Nêu cách hoạt động và lợi ích.',
    k: ['Máy trung gian giữa client và Internet', 'Nhận yêu cầu, xét luật, rồi gửi thay client', 'Lọc nội dung, kiểm soát truy cập', 'Lưu đệm (cache) để tăng tốc', 'Che địa chỉ IP nội bộ'],
    a: `<p><b>Proxy server</b> là máy trung gian giữa người dùng và Internet.</p><p><b>Hoạt động:</b> client gửi yêu cầu tới proxy. Proxy xét có cho phép không. Nếu cho, proxy tự kết nối tới server thật, nhận kết quả rồi trả về cho client. Server thật chỉ thấy địa chỉ của proxy.</p>
<p><b>Lợi ích:</b> lọc nội dung và kiểm soát ai được truy cập gì, lưu đệm trang hay dùng để tải nhanh và đỡ băng thông, che địa chỉ IP nội bộ.</p>
<p><b>Hạn chế:</b> proxy quá tải thì mọi người đều chậm, proxy hỏng thì mất truy cập, và chủ proxy có thể theo dõi lưu lượng không mã hoá.</p>` },
  { id: 'e2g', c: 2, src: 'Câu tự soạn theo slide bài 5', t: 'Phân biệt địa chỉ MAC, địa chỉ IP và tên miền. Giao thức nào chuyển đổi giữa chúng?',
    k: ['MAC: 48 bit, ghi trong card mạng, dùng trong một mạng LAN', 'IP: 32 bit (IPv4), do người dùng đặt hoặc DHCP cấp, dùng trên liên mạng', 'Tên miền: tên dễ nhớ cho con người', 'DNS đổi tên miền thành IP', 'ARP tìm MAC từ IP'],
    a: `<table class="stack"><thead><tr><th>Tiêu chí</th><th>Địa chỉ MAC</th><th>Địa chỉ IP</th><th>Tên miền</th></tr></thead><tbody>
<tr><td>Ví dụ</td><td>00-1A-2B-3C-4D-5E</td><td>192.168.1.10</td><td>www.example.com</td></tr>
<tr><td>Độ dài</td><td>48 bit</td><td>32 bit (IPv4)</td><td>Chuỗi ký tự</td></tr>
<tr><td>Ai gán</td><td>Nhà sản xuất card mạng</td><td>Người quản trị hoặc DHCP</td><td>Chủ tên miền đăng ký</td></tr>
<tr><td>Phạm vi</td><td>Trong một mạng</td><td>Qua nhiều mạng</td><td>Toàn Internet</td></tr>
<tr><td>Tầng OSI</td><td>2</td><td>3</td><td>7</td></tr></tbody></table>
<p>Khi mở một trang web: <b>DNS</b> đổi tên miền thành IP, rồi <b>ARP</b> tìm MAC của chặng kế tiếp từ địa chỉ IP.</p>` },
  { id: 'e2h', c: 2, src: 'Câu tự soạn theo slide bài 4', t: 'Trình bày quá trình máy A liên lạc với máy B trong hai trường hợp: cùng mạng và khác mạng.',
    k: ['A so IP đích với subnet mask để biết cùng hay khác mạng', 'Cùng mạng: tìm MAC của B trong ARP cache, chưa có thì ARP quảng bá', 'B trả lời riêng cho A, A lưu vào ARP cache', 'Khác mạng: A tìm MAC của default gateway, gửi gói có IP đích là B và MAC đích là gateway', 'Router định tuyến, dùng ARP tìm MAC của B ở mạng kia, đóng frame mới'],
    a: `<p><b>Cùng mạng:</b> A tìm MAC của B trong ARP cache. Chưa có thì gửi ARP Request quảng bá: "Ai có IP này?". Mọi máy đều nhận, chỉ B trả lời bằng ARP Reply. A lưu lại rồi gửi frame thẳng tới B.</p>
<p><b>Khác mạng:</b></p><ol><li>A tìm MAC của <b>default gateway</b> (bằng ARP nếu chưa biết).</li><li>A gửi gói tin có IP đích là B, MAC đích là gateway.</li><li>Router gỡ frame, đọc IP đích, tra bảng định tuyến để chọn cổng ra.</li><li>Router dùng ARP tìm MAC của B ở mạng kia, đóng frame mới và gửi đi.</li></ol>
<p class="warn">Slide bài 4 trang 12 và 13 viết rằng A gửi "ARP request hỏi MAC của B" tới gateway. Thực tế A gửi luôn gói dữ liệu, không hỏi MAC của B. Người hỏi MAC của B là router.</p>` },
  { id: 'e3a', c: 3, src: 'Đề 2018-2019 và 2019-2020', t: 'Trình bày khái niệm về Router và cho 2 ví dụ trong thực tế.',
    k: ['Router là thiết bị tầng 3 (Network)', 'Kết nối hai hay nhiều mạng khác nhau', 'Chọn đường dựa vào IP đích và bảng định tuyến', 'Không chuyển tiếp gói quảng bá', 'Hai ví dụ cụ thể'],
    a: `<p><b>Router</b> (bộ định tuyến) là thiết bị tầng 3 của mô hình OSI, dùng để kết nối hai hay nhiều mạng IP. Router đọc địa chỉ IP đích, tra bảng định tuyến và chuyển gói tin theo đường phù hợp. Mỗi cổng của router là một miền quảng bá riêng.</p>
<p><b>Ví dụ:</b> (1) Router Wifi ở nhà nối mạng nội bộ với nhà cung cấp Internet. (2) Router của trường nối các phòng máy ở những mạng con khác nhau và nối ra Internet.</p>` },
  { id: 'e3b', c: 3, src: 'Đề 2022-2023', t: 'Router Wifi là thiết bị gì? Trình bày ngắn gọn sự khác biệt của Access Point và Router Wifi.',
    k: ['Router Wifi gồm nhiều chức năng: định tuyến, phát Wi-Fi, switch, thường có NAT và DHCP', 'Access Point chỉ nối thiết bị không dây vào mạng có dây sẵn có', 'Khác về tầng: router tầng 3, AP tầng 2', 'Khác về mạng: router tạo mạng riêng, AP dùng chung mạng', 'Nêu khi nào dùng loại nào'],
    a: `<p><b>Router Wifi</b> là thiết bị tích hợp: vừa định tuyến giữa mạng nội bộ và Internet, vừa phát Wi-Fi, vừa có vài cổng LAN như một switch. Thường kèm NAT, DHCP server và tường lửa đơn giản.</p>
<table class="stack"><thead><tr><th>Tiêu chí</th><th>Access Point</th><th>Router Wifi</th></tr></thead><tbody>
<tr><td>Tầng OSI</td><td>Tầng 2</td><td>Tầng 3 (kèm chức năng tầng 2)</td></tr><tr><td>Nhiệm vụ</td><td>Nối thiết bị Wi-Fi vào mạng có dây sẵn có</td><td>Nối hai mạng khác nhau và phát Wi-Fi</td></tr>
<tr><td>Mạng IP</td><td>Cùng mạng với hệ thống có sẵn</td><td>Tạo mạng nội bộ riêng</td></tr><tr><td>DHCP, NAT</td><td>Thường không</td><td>Thường có</td></tr>
<tr><td>Dùng khi</td><td>Mở rộng vùng phủ sóng</td><td>Cần kết nối ra Internet</td></tr></tbody></table>` },
  { id: 'e3c', c: 3, src: 'Đề 2023-2024 và 2024-2025', t: 'Router là thiết bị gì? Để tiết kiệm chi phí, phòng thực hành thường dùng loại Router gì (cứng/mềm)? Nêu khác biệt của 2 kiểu. Nếu dùng máy tính để bàn làm Router thì cần bao nhiêu card mạng, và đó là loại cứng hay mềm?',
    k: ['Định nghĩa router đúng tầng 3', 'Phòng thực hành: router mềm, vì tận dụng máy tính sẵn có', 'Router cứng: thiết bị chuyên dụng, ổn định, nhanh, đắt hơn', 'Router mềm: phần mềm trên máy tính, rẻ, linh hoạt, phụ thuộc cấu hình máy', 'Ít nhất 2 card mạng, thuộc loại router mềm'],
    a: `<p><b>Router</b> là thiết bị tầng 3, nối các mạng khác nhau và chọn đường cho gói tin dựa trên địa chỉ IP.</p>
<p>Phòng thực hành thường dùng <b>router mềm</b> để tiết kiệm: cài phần mềm lên máy tính có sẵn, ví dụ dịch vụ định tuyến của Windows Server hoặc Linux.</p>
<table class="stack"><thead><tr><th>Tiêu chí</th><th>Router cứng</th><th>Router mềm</th></tr></thead><tbody>
<tr><td>Bản chất</td><td>Thiết bị chuyên dụng, có hệ điều hành riêng</td><td>Máy tính thường chạy phần mềm định tuyến</td></tr>
<tr><td>Hiệu năng</td><td>Cao, ổn định, chạy liên tục</td><td>Phụ thuộc cấu hình máy và hệ điều hành</td></tr>
<tr><td>Chi phí</td><td>Cao hơn</td><td>Thấp, tận dụng máy có sẵn</td></tr><tr><td>Linh hoạt</td><td>Theo chức năng nhà sản xuất hỗ trợ</td><td>Dễ thay đổi, thêm chức năng</td></tr></tbody></table>
<p>Máy tính để bàn làm router cần <b>ít nhất 2 card mạng</b>: một nối mạng trong phòng, một nối mạng bên ngoài. Đây là <b>router mềm</b>.</p>` },
  { id: 'e3d', c: 3, src: 'Câu tự soạn theo cấu trúc đề mới', t: 'Phân biệt Hub, Switch, Router. Vì sao ngày nay hub hầu như bị switch thay thế?',
    k: ['Tầng hoạt động: 1, 2, 3', 'Căn cứ chuyển: không đọc địa chỉ, MAC, IP', 'Cách chuyển: phát mọi cổng, đúng cổng, chọn đường giữa các mạng', 'Miền đụng độ và miền quảng bá', 'Lý do hub bị thay: đụng độ, chia sẻ băng thông, dễ nghe lén'],
    a: `<table class="stack"><thead><tr><th>Tiêu chí</th><th>Hub</th><th>Switch</th><th>Router</th></tr></thead><tbody>
<tr><td>Tầng OSI</td><td>1</td><td>2</td><td>3</td></tr><tr><td>Dựa vào</td><td>Không đọc địa chỉ</td><td>Địa chỉ MAC</td><td>Địa chỉ IP</td></tr>
<tr><td>Cách chuyển</td><td>Phát ra mọi cổng còn lại</td><td>Tới đúng cổng</td><td>Chọn đường giữa các mạng</td></tr>
<tr><td>Miền đụng độ</td><td>Tất cả cổng chung một</td><td>Mỗi cổng một</td><td>Mỗi cổng một</td></tr><tr><td>Miền quảng bá</td><td>Chung</td><td>Chung</td><td>Mỗi cổng một</td></tr></tbody></table>
<p>Hub bị thay vì mọi máy phải chia nhau băng thông, dễ đụng độ, và dữ liệu gửi tới mọi máy nên dễ bị nghe lén. Switch khắc phục cả ba điểm, giá nay cũng rẻ.</p>` },
  { id: 'e3e', c: 3, src: 'Câu tự soạn theo cấu trúc đề mới', t: 'Firewall là gì? Nêu chức năng và phân biệt với Router.',
    k: ['Định nghĩa: kiểm soát lưu lượng theo luật, đặt giữa mạng tin cậy và không tin cậy', 'Căn cứ: IP, cổng, giao thức, trạng thái kết nối', 'Có hai dạng: phần cứng và phần mềm', 'Khác mục tiêu: router để nối và chọn đường, firewall để lọc', 'Ví dụ luật cụ thể'],
    a: `<p><b>Firewall</b> (tường lửa) là thiết bị hoặc phần mềm kiểm soát lưu lượng ra vào mạng theo bộ luật, thường đặt giữa mạng nội bộ và Internet.</p>
<p><b>Chức năng:</b> cho phép hoặc chặn dựa vào địa chỉ IP, số cổng, giao thức và trạng thái kết nối. Loại hiện đại xem được cả nội dung ở tầng ứng dụng. Ngoài ra còn ghi nhật ký để theo dõi.</p>
<p><b>Khác Router:</b> router trả lời câu hỏi "đi đường nào", firewall trả lời câu hỏi "có được đi không". Nhiều thiết bị gộp cả hai.</p>
<p><b>Ví dụ luật:</b> cho máy nội bộ truy cập web cổng 443, chặn mọi kết nối Remote Desktop cổng 3389 từ Internet vào.</p>` },
  { id: 'e3h', c: 3, src: 'Câu tự soạn theo tài liệu VLE', t: 'Kể tên các loại Firewall. Mỗi loại lọc ở tầng nào và có ưu, nhược điểm gì?',
    k: ['Lọc gói: tầng 3 và 4, nhanh nhưng không xem nội dung', 'Cổng mức mạch: tầng Session, kiểm tra việc thiết lập kết nối', 'Cổng ứng dụng (proxy): tầng 7, chi tiết nhưng chậm', 'Kiểm tra trạng thái nhiều lớp: kết hợp, bảo mật cao, đắt', 'Nêu ví dụ hoặc trường hợp dùng'],
    a: FIRE_TABLE + '<p><b>Ví dụ:</b> chặn cổng 23 (Telnet) chỉ cần lọc gói. Chặn nhân viên vào một trang web cụ thể thì cần cổng ứng dụng.</p>' },
  { id: 'e3i', c: 3, src: 'Câu tự soạn theo tài liệu VLE', t: 'So sánh Bridge và Router. Khi nào dùng loại nào?',
    k: ['Bridge tầng 2, Router tầng 3', 'Bridge dùng MAC và frame, Router dùng IP và gói tin', 'Bridge nối đoạn cùng mạng, Router nối các mạng khác nhau', 'Quảng bá: Bridge cho qua, Router chặn', 'Nêu trường hợp dùng'],
    a: BRIDGE_ROUTER + '<p><b>Dùng Bridge</b> (nay là switch) để mở rộng một mạng LAN mà không đổi địa chỉ IP. <b>Dùng Router</b> khi cần nối các mạng con khác nhau hoặc ra Internet.</p>' },
  { id: 'e3f', c: 3, src: 'Câu tự soạn theo slide bài 2', t: 'Phân biệt Repeater với Hub, và Bridge với Switch.',
    k: ['Repeater và Hub cùng ở tầng 1, không đọc địa chỉ', 'Hub giống repeater nhiều cổng, làm trung tâm mạng hình sao', 'Bridge và Switch cùng ở tầng 2, dựa vào địa chỉ MAC', 'Bridge thường 2 cổng, switch nhiều cổng, nhanh hơn, chia được VLAN', 'Nêu khác biệt về miền đụng độ giữa hai nhóm'],
    a: `<table class="stack"><thead><tr><th>Thiết bị</th><th>Tầng</th><th>Số cổng</th><th>Làm gì</th><th>Miền đụng độ</th></tr></thead><tbody>
<tr><td>Repeater</td><td>1</td><td>Thường 2</td><td>Tái tạo tín hiệu để vượt giới hạn 100 m của cáp UTP</td><td>Không tách</td></tr>
<tr><td>Hub</td><td>1</td><td>Nhiều</td><td>Nhận ở một cổng, phát ra mọi cổng còn lại</td><td>Tất cả chung một</td></tr>
<tr><td>Bridge</td><td>2</td><td>Thường 2</td><td>Nối hai đoạn mạng, đọc MAC, chỉ chuyển khi cần</td><td>Mỗi cổng một</td></tr>
<tr><td>Switch</td><td>2</td><td>Nhiều</td><td>Học MAC, chuyển đúng cổng, tạo được VLAN</td><td>Mỗi cổng một</td></tr></tbody></table>
<p>Nhớ nhanh: <b>hub là repeater nhiều cổng, switch là bridge nhiều cổng</b>. Ranh giới giữa hai nhóm là có đọc địa chỉ MAC hay không.</p>` },
  { id: 'e3g', c: 3, src: 'Câu tự soạn theo slide bài 2', t: 'Trình bày chức năng của Card mạng, Modem và Gateway. Phân biệt Gateway với Default gateway.',
    k: ['Card mạng nối máy vào mạng và mang địa chỉ MAC', 'Card mạng làm việc ở tầng 1 và tầng 2', 'Modem điều chế và giải điều chế tín hiệu', 'Gateway chuyển đổi giữa hai hệ thống khác giao thức', 'Default gateway là IP cổng router để ra mạng khác'],
    a: `<ul><li><b>Card mạng (NIC):</b> gắn máy vào môi trường truyền, đổi dữ liệu thành tín hiệu và ngược lại. Mỗi card có một địa chỉ MAC. Làm việc ở tầng 1 và tầng 2.</li>
<li><b>Modem:</b> điều chế tín hiệu số thành dạng truyền được trên đường điện thoại hoặc cáp, và giải điều chế ở đầu nhận. Modem ADSL ở nhà thường gộp luôn router và switch.</li>
<li><b>Gateway:</b> nối hai hệ thống dùng giao thức khác nhau và chuyển đổi giữa chúng, có thể làm việc tới tầng 7. Ví dụ: cổng nối tổng đài điện thoại thường với điện thoại qua Internet.</li></ul>
<p><b>Default gateway</b> là khái niệm khác: đó là địa chỉ IP của cổng router mà máy gửi tới khi đích nằm ngoài mạng. IP của máy và của default gateway phải cùng một mạng.</p>` },
  // Câu 4
  { id: 'e4k', c: 4, src: 'Bài tập củng cố thầy giao', t: 'Cho địa chỉ 203.162.10.0/22, xác định đây là địa chỉ IP hay địa chỉ đường mạng. Nếu là địa chỉ IP, hãy xác định địa chỉ đường mạng và chia đường mạng đó thành 7 mạng con bằng nhau.',
    k: ['/22 có 10 bit host, bước nhảy ở octet thứ ba là 4', 'Kết luận: là địa chỉ IP của host, vì phần host khác toàn 0', 'Địa chỉ đường mạng là 203.162.8.0/22', 'Mượn 3 bit vì 2³ = 8 ≥ 7, prefix mới /25', 'Bảng đúng, bước nhảy 128, chỉ rõ dùng 7 và dư 1 mạng'],
    a: () => `<p><b>Bước 1. Địa chỉ IP hay địa chỉ đường mạng?</b> /22 nghĩa là 22 bit mạng và 10 bit host. Ranh giới nằm trong octet thứ ba: 6 bit đầu thuộc mạng, 2 bit sau thuộc host.</p>
<p class="mono">10 = 000010<span class="hl">10</span> và octet cuối 0 = <span class="hl">00000000</span></p>
<p>Phần host là <b>10 00000000</b>, không phải toàn 0, cũng không phải toàn 1. Vậy 203.162.10.0/22 là <b>địa chỉ IP của một host</b>, không phải địa chỉ đường mạng.</p>
<p class="warn">Bẫy: thấy octet cuối bằng 0 thì dễ vội kết luận là địa chỉ mạng. Điều đó chỉ đúng với /24, tức là cách nghĩ theo lớp C.</p>
<p><b>Bước 2. Địa chỉ đường mạng.</b> Mask là 255.255.252.0, bước nhảy ở octet thứ ba là 256 − 252 = 4. Các khối bắt đầu ở 0, 4, 8, 12… Số 10 nằm trong khối 8 đến 11, nên:</p>
${ipTable([at('Mạng gốc', '203.162.8.0', 22)], 'Mạng')}
<p><b>Bước 3. Chia thành 7 mạng con bằng nhau.</b> Số mạng con chia đều luôn là luỹ thừa của 2, không có cách chia ra đúng 7. Tìm x nhỏ nhất để 2^x ≥ 7: x = <b>3</b>, được 8 mạng con. Prefix mới 22 + 3 = <b>/25</b>, mask 255.255.255.128, bước nhảy 128, mỗi mạng 2⁷ − 2 = <b>126</b> host.</p>
${ipTable(Net.split(ip('203.162.8.0'), 22, 25).map((b, i) => [i < 7 ? 'Mạng ' + (i + 1) : 'Mạng 8 (dư, để dành)', b]))}
<p>Để ý: 203.162.10.0 giờ lại là <b>địa chỉ mạng</b> của mạng con thứ 5, vì prefix đã đổi thành /25. Cùng một dãy số, prefix khác thì vai trò khác.</p>
<p class="warn">Nếu thầy dùng quy tắc cũ 2^x − 2 thì 2³ − 2 = 6 không đủ 7, phải mượn 4 bit thành /26, mỗi mạng 62 host. Nên ghi rõ bạn tính theo cách nào.</p>` },
  { id: 'e4j', c: 4, src: 'Kiến thức mở rộng thầy dặn', t: 'So sánh cơ chế hoạt động của phân lớp truyền thống (Class A, B, C) và cơ chế hoạt động của CIDR (Classless Inter-Domain Routing).',
    k: ['Phân lớp: các bit đầu quyết định ranh giới, cố định ở /8, /16, /24', 'CIDR: ranh giới do prefix /n đi kèm quyết định, đặt ở bit nào cũng được', 'Lãng phí địa chỉ: nêu ví dụ bằng số', 'Bảng định tuyến: CIDR gộp được nhiều mạng thành một dòng', 'CIDR chọn đường theo prefix dài nhất'],
    a: () => `<p><b>Phân lớp truyền thống:</b> router nhìn các bit đầu của địa chỉ để biết lớp, từ đó suy ra phần mạng. Không cần gửi kèm mask, nhưng mạng chỉ có ba cỡ.</p>
<p><b>CIDR:</b> bỏ khái niệm lớp. Mỗi địa chỉ đi kèm prefix /n cho biết đúng n bit đầu là phần mạng.</p>${CIDR_TABLE}
<p><b>Ví dụ:</b> với 203.162.10.0/22, nghĩ theo lớp thì đây là địa chỉ mạng của một mạng lớp C. Theo CIDR thì đây là một host trong mạng 203.162.8.0/22, và khối /22 đó gộp 4 mạng lớp C từ 203.162.8.0 đến 203.162.11.0.</p>` },
  { id: 'e4l', c: 4, src: 'Bài tập cuối slide bài 5', t: 'Công ty có 8 phòng ban, dùng mạng 192.168.1.0. Hãy chia thành 8 mạng con, cho biết dải địa chỉ host và địa chỉ broadcast của từng mạng con.',
    k: ['Lớp C, mask mặc định 255.255.255.0', 'Mượn 3 bit vì 2³ = 8', 'Prefix /27, mask 255.255.255.224', 'Bước nhảy 32, mỗi mạng 30 host', 'Bảng đủ 8 mạng và đúng broadcast'],
    a: () => `<p>192.168.1.0 thuộc lớp C, mặc định /24. 2³ = 8 nên mượn <b>3 bit</b>, prefix mới <b>/27</b>, mask 255.255.255.224, bước nhảy 32, mỗi mạng 2⁵ − 2 = <b>30</b> host.</p>${splitTable('192.168.1.0', 24, 27)}` },
  { id: 'e4a', c: 4, src: 'Đề 2018-2019, câu 3', t: 'Cho 192.168.1.15/24. (a) Là IP của host hay vùng mạng, thuộc lớp nào, vì sao? (b) Chia thành 4 mạng con bằng nhau, tính số bit mượn và lập bảng. (c) 4 mạng con gán cho 4 phòng đã có switch thì cần thêm thiết bị gì, kết nối và cấu hình thế nào?',
    k: ['(a) Lớp C vì octet đầu 192 nằm trong 192 đến 223', '(a) Là host vì phần host bằng 15, không phải toàn 0 hay toàn 1', '(b) Mượn 2 bit, prefix /26, mask 255.255.255.192', '(b) Bảng đủ 4 mạng, bước nhảy 64', '(c) Router hoặc switch layer 3, 4 cổng, gateway cho từng phòng'],
    a: () => `<p><b>(a)</b> Octet đầu là 192, nằm trong 192 đến 223, nên thuộc <b>lớp C</b>. Với /24, phần host là octet cuối = 15, không phải toàn bit 0 (địa chỉ mạng) hay toàn bit 1 (broadcast), nên đây là địa chỉ của <b>host</b>. Mạng chứa nó là 192.168.1.0/24.</p>
<p><b>(b)</b> 4 = 2² nên mượn <b>2 bit</b>. Prefix mới 24 + 2 = <b>/26</b>. Bước nhảy 256 − 192 = 64.</p>${splitTable('192.168.1.0', 24, 26)}
<p class="warn">Bài làm trong file "De MMT 2019-1.docx" của bạn ghi /27, bước nhảy 32. Đó là chia thành 8 mạng, không phải 4.</p>
<p><b>(c)</b> Thêm một <b>router</b> có 4 cổng LAN (hoặc switch layer 3, hoặc router một cổng kết hợp VLAN). Nối mỗi switch vào một cổng. Đặt IP cho mỗi cổng thuộc mạng con của phòng đó, ví dụ 192.168.1.1, .65, .129, .193, mask 255.255.255.192. Các máy đặt default gateway là IP cổng router của phòng mình. Bốn mạng nối trực tiếp vào cùng router nên không cần cấu hình thêm định tuyến.</p>` },
  { id: 'e4b', c: 4, src: 'Đề 2018-2019, câu 4', t: 'Được cấp 192.168.1.0/24. Phòng 1 có 100 máy, phòng 2 có 60 máy, phòng 3 có 50 máy. Trình bày cách chia các mạng con.',
    k: ['Xếp phòng theo thứ tự từ nhiều máy tới ít máy', 'Chọn /25 cho 100 máy vì 2⁷ − 2 = 126', 'Chọn /26 cho 60 và 50 máy vì 2⁶ − 2 = 62', 'Kiểm tra tổng: 128 + 64 + 64 = 256, vừa khít', 'Bảng đúng đủ các cột'],
    a: () => `<p>Phòng 1 cần 7 bit host (126), phòng 2 và phòng 3 cần 6 bit host (62). Tổng khối: 128 + 64 + 64 = 256, vừa khít /24.</p>${ipTable([at('Phòng 1 (100)', '192.168.1.0', 25), at('Phòng 2 (60)', '192.168.1.128', 26), at('Phòng 3 (50)', '192.168.1.192', 26)], 'Phòng')}
<p><b>Nghĩ thêm:</b> dải đã dùng hết. Đề không nhắc tới đường nối giữa các router, nên dùng một router ba cổng là đủ.</p>` },
  { id: 'e4c', c: 4, src: 'Đề 2019-2020, câu 4', t: 'Được cấp 192.170.10.0/24. Các phòng có 60, 32, 25 và 10 máy. Mỗi phòng một Router, nối 1 ⇔ 2 ⇔ 3 ⇔ 4. (a) Cần chia bao nhiêu mạng con? (b) Trình bày cách chia.',
    k: ['(a) 7 mạng con: 4 phòng và 3 đường nối', '32 máy phải dùng /26, không phải /27', '25 máy dùng /27, 10 máy dùng /28', 'Mỗi đường nối một /30', 'Tổng 64 + 64 + 32 + 16 + 3 × 4 = 188, không vượt 256'],
    a: () => `<p><b>(a)</b> 4 mạng cho 4 phòng và 3 mạng cho 3 đường nối giữa các router: <b>7 mạng con</b>.</p>
<p><b>(b)</b> 60 máy cần /26. <b>32 máy cũng cần /26</b> vì /27 chỉ có 30 host. 25 máy cần /27, 10 máy cần /28, đường nối dùng /30. Tổng 64 + 64 + 32 + 16 + 4 + 4 + 4 = 188 ≤ 256, chia được.</p>
${ipTable(Net.vlsm(ip('192.170.10.0'), 24, [{ name: 'Phòng 1 (60)', n: 60 }, { name: 'Phòng 2 (32)', n: 32 }, { name: 'Phòng 3 (25)', n: 25 }, { name: 'Phòng 4 (10)', n: 10 }], 3).blocks.map(b => [b.name, b]), 'Mạng')}` },
  { id: 'e4d', c: 4, src: 'Đề 2019-2020 (câu 3) và 2022-2023 (câu 4)', t: 'Cho 192.186.10.10/24. (a) Thuộc lớp nào, là host hay vùng mạng, vì sao? (b) Chia với số mạng con tối đa thì mượn mấy bit, bao nhiêu mạng con, bao nhiêu host? (c) Chia thành 2 mạng con và lập bảng. (d) Hai phòng đã có switch, cần thêm thiết bị gì để liên lạc với nhau?',
    k: ['(a) Lớp C, là host vì phần host bằng 10', '(b) Mượn 6 bit, 64 mạng con (62 theo quy tắc cũ), 2 host', '(c) Mượn 1 bit, /25, mask 255.255.255.128', '(c) Bảng đúng cho 0 và 128', '(d) Router, mỗi cổng một mạng, đặt gateway cho máy'],
    a: () => `<p><b>(a)</b> Octet đầu 192 nên thuộc <b>lớp C</b>. Phần host = 10, không toàn 0 cũng không toàn 1, nên là địa chỉ <b>host</b> trong mạng 192.186.10.0/24. Chú ý đề ghi 192.<b>186</b>, đây không phải dải dùng riêng 192.168.</p>
<p><b>(b)</b></p>${MAXSUB}<p><b>(c)</b> 2 = 2¹ nên mượn 1 bit, prefix /25.</p>${splitTable('192.186.10.0', 24, 25)}
<p><b>(d)</b> Thêm một <b>router</b> (hoặc switch layer 3). Cổng 1 đặt 192.186.10.1/25 nối switch phòng 1, cổng 2 đặt 192.186.10.129/25 nối switch phòng 2. Máy trong mỗi phòng đặt default gateway là IP cổng router tương ứng.</p>` },
  { id: 'e4e', c: 4, src: 'Đề 2022-2023, câu 3', t: 'Được cấp 203.0.0.0/24. Phòng 1 có 80 máy, phòng 2 có 80 máy, phòng 3 có 40 máy. Mỗi phòng có Router riêng, nối 1 ⇔ 2 ⇔ 3. Địa chỉ được cấp có thể chia đáp ứng mô tả trên hay không? Trình bày giải pháp.',
    k: ['Kết luận: không chia được với mỗi phòng một mạng con', '80 máy cần /25 (126), 40 máy cần /26 (62)', 'Tính tổng 128 + 128 + 64 = 320 > 256', 'Nhắc tới 2 đường nối, mỗi đường một /30', 'Đề xuất giải pháp: xin dải lớn hơn, ví dụ /23, và chia cụ thể'],
    a: () => `<p><b>Không</b>, nếu mỗi phòng là một mạng con. 80 máy cần khối 128 địa chỉ (/25), 40 máy cần khối 64 (/26). Riêng ba phòng đã cần 128 + 128 + 64 = 320 địa chỉ, vượt 256 của /24. Còn phải thêm 2 đường nối router, mỗi đường 4 địa chỉ, tổng là 328.</p>
<p><b>Bẫy:</b> tổng số máy là 200, nhỏ hơn 254, nên nhìn qua tưởng đủ. Nhưng khối địa chỉ chỉ có thể là 4, 8, 16, 32, 64, 128, 256.</p>
<p><b>Giải pháp:</b> xin cấp dải /23 (512 địa chỉ), ví dụ 203.0.0.0/23, rồi chia:</p>
${ipTable(Net.vlsm(ip('203.0.0.0'), 23, [{ name: 'Phòng 1 (80)', n: 80 }, { name: 'Phòng 2 (80)', n: 80 }, { name: 'Phòng 3 (40)', n: 40 }], 2).blocks.map(b => [b.name, b]), 'Mạng')}
<p>Đây là địa chỉ công cộng nên không tự ý mở rộng được, phải được nhà cung cấp cấp. Cách khác: dùng địa chỉ dùng riêng bên trong và NAT ra ngoài.</p>` },
  { id: 'e4f', c: 4, src: 'Đề HK1 2023-2024, câu 3', t: 'Được cấp 10.0.0.0/24. Phòng 1 có 60 máy, phòng 2 có 80 máy, phòng 3 có 32 máy. Mỗi phòng có Router riêng, nối 1 ⇔ 2 ⇔ 3. Có chia được không? Trình bày giải pháp.',
    k: ['60 máy cần /26, 80 máy cần /25, 32 máy cần /26', 'Ba phòng cần 128 + 64 + 64 = 256, vừa khít /24', 'Nhận ra không còn chỗ cho 2 đường nối router', 'Kết luận rõ ràng, có điều kiện', 'Giải pháp cho đường nối, ví dụ lấy từ 10.0.1.0'],
    a: () => `<p>80 máy cần /25, 60 máy cần /26, <b>32 máy cần /26</b> (vì /27 chỉ có 30 host). Tổng ba phòng: 128 + 64 + 64 = 256, <b>vừa khít</b> /24.</p>
<p>Nhưng 2 đường nối 1 ⇔ 2 và 2 ⇔ 3 cũng là 2 mạng riêng, cần thêm 2 × 4 = 8 địa chỉ. Tổng 264 > 256. Vậy <b>dải /24 đủ cho ba phòng, nhưng không đủ cho cả hệ thống</b> như mô tả.</p>
<p><b>Giải pháp:</b> dùng trọn /24 cho ba phòng, lấy đường nối từ dải khác. 10.0.0.0/8 là dải dùng riêng nên làm được ngay.</p>
${ipTable([at('Phòng 2 (80)', '10.0.0.0', 25), at('Phòng 1 (60)', '10.0.0.128', 26), at('Phòng 3 (32)', '10.0.0.192', 26), at('Đường nối 1 ⇔ 2', '10.0.1.0', 30), at('Đường nối 2 ⇔ 3', '10.0.1.4', 30)], 'Mạng')}` },
  { id: 'e4g', c: 4, src: 'Đề HK2 2024-2025, câu 3', t: 'Được cấp 192.168.0.0/24. Phòng 1 có 70 máy, phòng 2 có 130 máy. Mỗi phòng có Router riêng và nối với Router Trung tâm (P.1 ⇔ R.Trung tâm ⇔ P.2). Có chia được không? Trình bày giải pháp.',
    k: ['Kết luận: không, nếu mỗi phòng một mạng con', '130 máy cần khối 256 (/24) vì /25 chỉ có 126 host', '70 máy cần khối 128 (/25)', 'Tổng 384 > 256, chưa kể 2 đường nối', 'Giải pháp cụ thể, ví dụ dải 192.168.0.0/23'],
    a: () => `<p><b>Không</b>, nếu mỗi phòng là một mạng con. /25 chỉ có 126 host nên 130 máy cần trọn một /24. Phòng 70 máy cần thêm một /25. Tổng 256 + 128 = 384 > 256, chưa kể 2 đường nối tới Router Trung tâm.</p>
<p><b>Giải pháp chính:</b> dùng dải lớn hơn. 192.168.0.0 là dải dùng riêng nên có thể mở thành 192.168.0.0/23:</p>
${ipTable(Net.vlsm(ip('192.168.0.0'), 23, [{ name: 'Phòng 2 (130)', n: 130 }, { name: 'Phòng 1 (70)', n: 70 }], 2).blocks.map(b => [b.name, b]), 'Mạng')}
<p><b>Nghĩ sâu hơn:</b> nếu cho phép một phòng dùng nhiều mạng con thì /24 lại đủ. Trừ 1 địa chỉ làm gateway ở mỗi mạng: phòng 2 dùng /25 và /29 (125 + 5 = 130 máy), phòng 1 dùng /26 và /28 (61 + 13 = 74 máy). Tổng khối 128 + 8 + 64 + 16 + 2 × 4 = 224 ≤ 256.</p>
${ipTable([at('Phòng 2, phần 1', '192.168.0.0', 25), at('Phòng 1, phần 1', '192.168.0.128', 26), at('Phòng 1, phần 2', '192.168.0.192', 28), at('Phòng 2, phần 2', '192.168.0.208', 29), at('Đường nối 1', '192.168.0.216', 30), at('Đường nối 2', '192.168.0.220', 30)], 'Mạng')}
<p>Cách này cấu hình phức tạp hơn. Khi thi nên trả lời theo hướng chính, rồi nêu thêm cách này như một phương án.</p>` },
  { id: 'e4h', c: 4, src: 'Đề HK1 2023-2024 và HK2 2024-2025, câu 4', t: 'Cho 203.0.0.10/24 (đề 2023-2024 dùng 203.100.10.10/24, cách làm giống hệt). (a) Thuộc lớp nào, là host hay vùng mạng? (b) Chia số mạng con tối đa thì sao? (c) Chia thành 2 mạng con và lập bảng.',
    k: ['(a) Lớp C vì 203 nằm trong 192 đến 223', '(a) Host vì phần host bằng 10', '(b) Mượn 6 bit, 64 mạng con (62 theo quy tắc cũ), 2 host', '(c) /25, bước nhảy 128', '(c) Bảng đủ cột và đúng'],
    a: () => `<p><b>(a)</b> 203 nằm trong 192 đến 223 nên thuộc <b>lớp C</b>. Phần host = 10, khác toàn 0 và toàn 1, nên là địa chỉ <b>host</b>.</p><p><b>(b)</b></p>${MAXSUB}
<p><b>(c)</b> Mượn 1 bit, prefix /25.</p>${splitTable('203.0.0.0', 24, 25)}<p>Với đề 2023-2024, thay 203.0.0 bằng 203.100.10.</p>` },
  { id: 'e4i', c: 4, src: 'Đề giữa kỳ (phần chia mạng)', t: 'Được cấp 203.200.0.0/24. Phòng 101 có 20 máy, phòng 102 có 40 máy, phòng 103 có 80 máy. Ba Router nối thành tam giác. Chia mạng con sao cho phòng 101 thuộc dãy IP đầu.',
    k: ['Nhận ra có 6 mạng: 3 phòng và 3 đường nối', '20 máy /27, 40 máy /26, 80 máy /25', 'Phòng 101 đặt ở 203.200.0.0/27', 'Phòng 102 phải bắt đầu ở .64, không phải .32', 'Dùng khoảng trống .32 đến .63 cho đường nối'],
    a: () => `<p>20 máy cần /27, 40 máy cần /26, 80 máy cần /25. Tổng 32 + 64 + 128 + 3 × 4 = 236 ≤ 256, chia được.</p>
<p>Đề bắt phòng 101 đứng đầu nên không xếp khối lớn trước được. Khi đó phải tự canh ranh giới: khối 64 của phòng 102 phải bắt đầu ở bội số của 64, tức là <b>.64</b>. Khoảng trống .32 đến .63 vừa đủ cho 3 đường nối.</p>
${ipTable([at('Phòng 101 (20)', '203.200.0.0', 27), at('Đường nối 101-102', '203.200.0.32', 30), at('Đường nối 102-103', '203.200.0.36', 30), at('Đường nối 101-103', '203.200.0.40', 30), at('Phòng 102 (40)', '203.200.0.64', 26), at('Phòng 103 (80)', '203.200.0.128', 25)], 'Mạng')}` },
  // Thực hành, hiện ở trang Mở rộng
  { id: 'e5a', c: 5, src: 'Đề giữa kỳ, câu 2', t: 'Dựng mô hình ba Router nối tam giác theo bảng địa chỉ đã chia ở câu 1 và định tuyến để hệ thống vận hành.',
    k: ['Đặt IP cho cổng LAN và hai cổng nối của mỗi router, có no shutdown', 'Hai đầu một đường nối nằm cùng một /30', 'Mỗi router có đường tới hai phòng còn lại', 'Dùng đúng mask của từng mạng con, không dùng /24', 'Kiểm tra bằng show ip route và ping'],
    a: () => `<p>Đặt địa chỉ cho các cổng theo bảng đã chia. Tên cổng tuỳ loại router bạn chọn trong Packet Tracer.</p>
<table class="stack"><thead><tr><th>Router</th><th>Cổng LAN</th><th>Nối tới</th><th>Nối tới</th></tr></thead><tbody>
<tr><td>R101</td><td>203.200.0.1/27</td><td>R102: 203.200.0.33/30</td><td>R103: 203.200.0.41/30</td></tr>
<tr><td>R102</td><td>203.200.0.65/26</td><td>R101: 203.200.0.34/30</td><td>R103: 203.200.0.37/30</td></tr>
<tr><td>R103</td><td>203.200.0.129/25</td><td>R102: 203.200.0.38/30</td><td>R101: 203.200.0.42/30</td></tr></tbody></table>
<h4>Cách 1. Định tuyến tĩnh</h4>
<pre class="cli">R101(config)# ip route 203.200.0.64 255.255.255.192 203.200.0.34
R101(config)# ip route 203.200.0.128 255.255.255.128 203.200.0.42

R102(config)# ip route 203.200.0.0 255.255.255.224 203.200.0.33
R102(config)# ip route 203.200.0.128 255.255.255.128 203.200.0.38

R103(config)# ip route 203.200.0.0 255.255.255.224 203.200.0.41
R103(config)# ip route 203.200.0.64 255.255.255.192 203.200.0.37</pre>
<p>Các phòng đã thông nhau. Muốn ping được cả đường nối ở phía đối diện thì mỗi router thêm một dòng tới /30 mà nó không nối trực tiếp.</p>
<h4>Cách 2. RIP phiên bản 2, gõ giống nhau trên cả ba router</h4>
<pre class="cli">R101(config)# router rip
R101(config-router)# version 2
R101(config-router)# no auto-summary
R101(config-router)# network 203.200.0.0</pre>
<p class="warn">Phải có <b>version 2</b>. RIP phiên bản 1 không gửi kèm subnet mask nên không dùng được khi các mạng con có mask khác nhau. Đây chính là khác biệt giữa phân lớp và CIDR.</p>
<p><b>Kiểm tra:</b> <span class="mono">show ip route</span> trên từng router, rồi ping giữa các phòng.</p>` },
  { id: 'e5b', c: 5, src: 'Đề giữa kỳ, câu 3', t: 'Dựng Server DHCP để cấp IP cho các máy con trong ba phòng máy.',
    k: ['Đặt IP tĩnh cho DHCP server', 'Tạo ba dải cấp phát, mỗi mạng con một dải', 'Mỗi dải có default gateway đúng của phòng đó', 'Cấu hình ip helper-address trên cổng LAN của router các phòng khác', 'Máy con chọn DHCP và kiểm tra bằng ipconfig'],
    a: () => `<p>Đặt một server ở phòng 101 với IP tĩnh 203.200.0.2/27, gateway 203.200.0.1. Phòng 101 có 20 máy, thêm server và gateway là 22 địa chỉ, vẫn vừa /27.</p>
<table class="stack"><thead><tr><th>Dải cấp</th><th>Default gateway</th><th>Bắt đầu từ</th><th>Subnet mask</th><th>Số địa chỉ cần cấp</th></tr></thead><tbody>
<tr><td>Phòng 101</td><td>203.200.0.1</td><td>203.200.0.3</td><td>255.255.255.224</td><td>20</td></tr>
<tr><td>Phòng 102</td><td>203.200.0.65</td><td>203.200.0.66</td><td>255.255.255.192</td><td>40</td></tr>
<tr><td>Phòng 103</td><td>203.200.0.129</td><td>203.200.0.130</td><td>255.255.255.128</td><td>80</td></tr></tbody></table>
<p>Gói DHCP Discover là quảng bá nên không qua được router. Vì vậy cần bật chuyển tiếp trên <b>cổng LAN</b> của R102 và R103 (thay tên cổng cho đúng máy bạn):</p>
<pre class="cli">R102(config)# interface g0/0
R102(config-if)# ip helper-address 203.200.0.2

R103(config)# interface g0/0
R103(config-if)# ip helper-address 203.200.0.2</pre>
<p>Định tuyến ở câu 2 phải chạy trước thì server mới trả lời được cho phòng 102 và 103. Cuối cùng chọn DHCP trên từng máy con và xem lại bằng <span class="mono">ipconfig</span>.</p>` },
];

// Đề cũ ghép lại từ ngân hàng câu tự luận
const EXAMS = [
  ['HK2 2024-2025', ['e1d', 'e3c', 'e4g', 'e4h', 'e2b']],
  ['HK1 2023-2024', ['e1c', 'e3c', 'e4f', 'e4h', 'e2b']],
  ['HK2 2022-2023', ['e1b', 'e3b', 'e4e', 'e4d']],
  ['HK2 2019-2020', ['e1a', 'e3a', 'e4d', 'e4c']],
  ['HK2 2018-2019', ['e1a', 'e3a', 'e4a', 'e4b']],
  ['giữa kỳ', ['e4i', 'e5a', 'e5b']],
];

const PRESETS = [
  { name: 'Đề 2024-2025', base: '192.168.0.0', p: 24, rooms: [['Phòng 1', 70], ['Phòng 2', 130]], links: 2 },
  { name: 'Đề 2023-2024', base: '10.0.0.0', p: 24, rooms: [['Phòng 1', 60], ['Phòng 2', 80], ['Phòng 3', 32]], links: 2 },
  { name: 'Đề 2022-2023', base: '203.0.0.0', p: 24, rooms: [['Phòng 1', 80], ['Phòng 2', 80], ['Phòng 3', 40]], links: 2 },
  { name: 'Đề 2019-2020', base: '192.170.10.0', p: 24, rooms: [['Phòng 1', 60], ['Phòng 2', 32], ['Phòng 3', 25], ['Phòng 4', 10]], links: 3 },
  { name: 'Đề 2018-2019', base: '192.168.1.0', p: 24, rooms: [['Phòng 1', 100], ['Phòng 2', 60], ['Phòng 3', 50]], links: 0 },
];

const ERRATA = [
  ['Slide bài 5, trang 27', 'Số mạng con tối đa của lớp C là 2⁶ − 2 = 62', 'Quy tắc cũ. Hiện nay dùng cả mạng con đầu và cuối, nên là 64. Ví dụ chia 4 mạng ở trang 31 của chính slide cũng không trừ 2.'],
  ['File "De MMT 2019-1.docx", câu 3b', 'Chia 4 mạng con thành /27', 'Mượn 2 bit thì phải là /26, bước nhảy 64.'],
  ['Bài tập IP Update, bài 8', 'Lời giải ghi 192.168.20.4, .8, .12', 'Đề cho 197.168.20.1, nên phải là 197.168.20.4, .8, .12, đều /30.'],
  ['Slide bài 5, trang 33', 'Host đầu của mạng con 4 là 139.12.192.0', 'Đó là địa chỉ mạng. Host đầu là 139.12.192.1.'],
  ['Slide bài 3, trang 34', 'ARP dùng cho cả máy ở liên mạng', 'ARP chỉ chạy trong một mạng. Muốn ra mạng khác, máy hỏi MAC của gateway.'],
  ['Slide bài 3, trang 15 và 31', 'Transfer Control Protocol, Use Datagram Protocol', 'Tên đúng: Transmission Control Protocol và User Datagram Protocol.'],
  ['Slide bài 3, trang 28', 'DNS server được đặt trong trình duyệt', 'Thông thường DNS nằm trong cấu hình IP của máy, do DHCP cấp hoặc nhập tay.'],
  ['Slide bài 4, trang 12 và 13', 'Máy A gửi ARP hỏi MAC của máy B ở mạng khác tới gateway', 'Máy A chỉ hỏi MAC của gateway, rồi gửi luôn gói dữ liệu. Router mới là bên hỏi MAC của B.'],
  ['Slide bài 5, phần tóm tắt các lớp', 'Lớp D: 224.0.0.0 đến 240.0.0.0', 'Lớp D kết thúc ở 239.255.255.255. Từ 240.0.0.0 là lớp E.'],
  ['Slide bài 2, trang 7', 'Cáp đồng trục mỏng dài tối đa 187 m', 'Chuẩn 10BASE2 quy định 185 m.'],
  ['Slide bài 2, trang 13', 'Cat 6 dùng cho đường truyền 10.000 Mb/s', 'Cat 6 chỉ đạt 10 Gb/s ở đoạn ngắn, khoảng 55 m trở xuống. Muốn đủ 100 m cần Cat 6a.'],
  ['Slide bài 2, trang 19', 'Hub chủ động kiểm soát lưu lượng và sửa lỗi', 'Hub chủ động chỉ tái tạo tín hiệu. Nó không đọc frame nên không sửa lỗi dữ liệu.'],
  ['Lab 3, mục 3.2', 'Subnet mask 192.168.2.254', 'Đó là IP của server. Subnet mask là 255.255.255.0.'],
  ['Tài liệu thực hành, bài 7', 'Router khác area thì không trao đổi được thông tin định tuyến', 'Hai router nối trực tiếp phải cùng area trên đường nối đó. Các area khác nhau vẫn thông nhau qua router biên (ABR) nối với area 0.'],
  ['Tài liệu VLE về cáp', 'Cat 5 đạt tới 200 Mb/s', 'Cat 5 dùng cho Ethernet 100 Mb/s. Cat 5e dùng cho 1 Gb/s.'],
  ['Tài liệu VLE về thiết bị, phần thuật ngữ', 'RJ45 là đầu nối của cáp đồng trục', 'RJ-45 dùng cho cáp xoắn đôi. Cáp đồng trục mạng LAN dùng đầu BNC.'],
  ['Tài liệu thực hành, bài 4 và 6', 'ip route 0.0.0.0.0.0.0.0 [next-hop]', 'Thiếu dấu cách. Lệnh đúng: ip route 0.0.0.0 0.0.0.0 [next-hop].'],
];

// ===== Trang Mở rộng =====
// lines: [x1, y1, x2, y2]. try: [nhãn nút, dây bị cắt, máy mất liên lạc, lời giải thích]
const TOPO = {
  star: { name: 'Hình sao (Star)', pos: { A: [15, 20], B: [85, 20], C: [15, 80], D: [85, 80], X: [50, 50] },
    lines: [[15, 20, 50, 50], [85, 20, 50, 50], [15, 80, 50, 50], [85, 80, 50, 50]],
    intro: 'Mọi máy nối về một thiết bị trung tâm. Đây là kiểu dùng nhiều nhất trong mạng LAN ngày nay.',
    pro: 'Một máy hỏng không ảnh hưởng máy khác. Dễ mở rộng, dễ tìm lỗi.', con: 'Phụ thuộc thiết bị trung tâm. Mỗi máy một sợi cáp, tối đa 100 m với UTP.',
    try: [['Đứt dây của máy A', [0], ['A'], 'Chỉ máy A mất liên lạc. Ba máy còn lại vẫn nói chuyện bình thường.'], ['Hỏng switch', [0, 1, 2, 3], ['A', 'B', 'C', 'D', 'X'], 'Thiết bị trung tâm hỏng thì cả mạng ngừng. Đây là điểm yếu lớn nhất của hình sao.']] },
  bus: { name: 'Tuyến (Bus)', pos: { A: [20, 20], B: [42, 80], C: [62, 20], D: [84, 80] },
    lines: [[5, 50, 50, 50], [50, 50, 97, 50], [20, 20, 20, 50], [42, 80, 42, 50], [62, 20, 62, 50], [84, 80, 84, 50]],
    intro: 'Mọi máy gắn vào một trục cáp chính bằng đầu chữ T. Hai đầu trục có terminator để triệt tín hiệu dội.',
    pro: 'Ít cáp, dễ lắp, rẻ.', con: 'Nghẽn khi lưu lượng lớn. Khó tìm chỗ hỏng, sửa thì phải ngưng cả mạng.',
    try: [['Đứt trục chính', [0, 1], ['A', 'B', 'C', 'D'], 'Chỗ đứt không có terminator nên tín hiệu dội lại gây nhiễu, cả mạng ngừng.'], ['Tắt máy A', [], ['A'], 'Máy trên trục bus chỉ nghe chứ không chuyển tiếp tín hiệu, nên các máy khác vẫn chạy.']] },
  ring: { name: 'Vòng (Ring)', pos: { A: [18, 20], B: [82, 20], C: [18, 80], D: [82, 80] },
    lines: [[18, 20, 82, 20], [82, 20, 82, 80], [82, 80, 18, 80], [18, 80, 18, 20]],
    intro: 'Các máy nối thành vòng tròn khép kín. Tín hiệu đi một chiều, qua từng máy.',
    pro: 'Tốn ít cáp hơn hình sao. Mỗi trạm có thể đạt tốc độ tối đa khi tới lượt truyền.', con: 'Đứt một chỗ là cả vòng ngừng.',
    try: [['Đứt một đoạn', [0], ['A', 'B', 'C', 'D'], 'Vòng đơn bị hở nên tín hiệu không đi trọn vòng, cả mạng ngừng. Loại vòng kép như FDDI có thể tự khép lại để chạy tiếp.'], ['Tắt máy A', [0, 3], ['A', 'B', 'C', 'D'], 'Mỗi máy phải chuyển tiếp tín hiệu cho máy kế. Một máy tắt cũng làm hở vòng, trừ khi có bộ phận tự nối tắt.']] },
  mesh: { name: 'Lưới (Mesh)', pos: { A: [18, 20], B: [82, 20], C: [18, 80], D: [82, 80] },
    lines: [[18, 20, 82, 20], [82, 20, 82, 80], [82, 80, 18, 80], [18, 80, 18, 20], [18, 20, 82, 80], [82, 20, 18, 80]],
    intro: 'Mỗi máy nối với tất cả các máy còn lại. Với n máy cần n(n − 1)/2 đường, 4 máy là 6 đường, 10 máy đã là 45 đường.',
    pro: 'Rất bền, bảo mật tốt, dễ cô lập lỗi.', con: 'Đắt, khó lắp đặt.',
    try: [['Đứt dây A và B', [0], [], 'Không máy nào mất liên lạc. A vẫn tới được B bằng đường vòng qua C hoặc D, nếu các máy này biết chuyển tiếp.'], ['Tắt máy A', [0, 3, 4], ['A'], 'Chỉ máy A mất. Ba máy còn lại vẫn nối trực tiếp với nhau.']] },
};
// Thứ tự màu 8 dây. [tên, mã màu, có sọc trắng]
const WC = { tl: ['trắng xanh lá', '#1b8a4b', 1], l: ['xanh lá', '#1b8a4b', 0], tc: ['trắng cam', '#e8720c', 1], c: ['cam', '#e8720c', 0], d: ['xanh dương', '#2563d9', 0], td: ['trắng xanh dương', '#2563d9', 1], tn: ['trắng nâu', '#8a4b1f', 1], n: ['nâu', '#8a4b1f', 0] };
const T568 = { A: ['tl', 'l', 'tc', 'd', 'td', 'c', 'tn', 'n'], B: ['tc', 'c', 'tl', 'd', 'td', 'l', 'tn', 'n'] };
// Nhóm 1 phát ở chân 1-2, nhóm 2 phát ở chân 3-6. Khác nhóm thì cáp thẳng, cùng nhóm thì cáp chéo.
const PORTS = [['Máy tính', 1], ['Server', 1], ['Router', 1], ['Switch', 2], ['Hub', 2]];

if (typeof module !== 'undefined') module.exports = { QUIZ, ESSAY, EXAMS, SORT, PRESETS, SEQ, ENCAP, VIDEOS, CLASSES, T568, PORTS, TOPO, DEVINFO, ASKED, YEARS };
