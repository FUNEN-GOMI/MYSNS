#flask 2.3.3/psycopg 3.1.18/SQLAlchemy/Flask-Migrate/flask_login/pytz

from flask import Flask, render_template, request, redirect, jsonify
from flask_sqlalchemy import SQLAlchemy
from sqlalchemy import func, or_, and_, desc
from flask_migrate import Migrate
from flask_login import UserMixin, LoginManager, current_user,login_user , login_required, logout_user
from datetime import datetime
import hashlib
import secrets
#funcはsql内でしか使用できないので
from datetime import datetime

import os
import json
import re

app = Flask(__name__)

#一旦ランダム、本番で変更

#LoginManagerでログイン状態を管理
login_manager = LoginManager()
login_manager.init_app(app)

#データベース接続

#フォーマット
if app.debug:
    app.config["SECRET_KEY"] = "Nashukechiryonnihiujikorota"
    DB_INFO = {
        "user": "postgres",
        "password": "Asd74fgh",
        "host": "localhost",
        "port": "5433",
        "name": "snsdatabase",
    }
    #データベース接続設定
    SQLALCHEMY_DATABASE_URI = "postgresql+psycopg://{user}:{password}@{host}:{port}/{name}".format(**DB_INFO)
else:
    # Herokuのプロジェクトmy-snsのSECRET_KEYのvalueを参照
    app.config["SECRET_KEY"] = os.environ.get('SECRET_KEY')
    # Herokuのプロジェクトmy-snsのDATABASE_URLのvalueを参照
    # Herokuのプロジェクトmy-snsのDATABASE_URLがsqlalchemyのurlと少し違うので初めの部分をreplaceする
    SQLALCHEMY_DATABASE_URI = os.environ.get('DATABASE_URL').replace('postgres://', 'postgresql+psycopg://')

#flask(app)内にURIを保存
app.config["SQLALCHEMY_DATABASE_URI"] = SQLALCHEMY_DATABASE_URI

#データベース初期化
db = SQLAlchemy()
#SQLAlchemyがどのデータベースと接続するか設定
db.init_app(app)

#flask-migrateの初期化
migrate = Migrate(app, db)

#テーブルを定義
#UserMixinでUserの内容をFlask_loginにおしえる
class User(UserMixin,  db.Model):
    __tablename__ = "users"

    user_id = db.Column(db.Integer, primary_key = True)
    #index = Trueで検索を高速化
    user_name = db.Column(db.String(50), nullable = False, unique = True, index = True)
    nick_name = db.Column(db.String(50), nullable = False)
    password_hash = db.Column(db.String(255), nullable = False)
    hash_salt = db.Column(db.String(8), nullable = False)
    profile_img = db.Column(db.String(300), nullable = True)
    profile_text = db.Column(db.String(250), nullable = True)
    #出来ればdf_tzではなくfunc
    created_at = db.Column(db.DateTime, nullable = False, default = func.now())
    #自分をフォローしてる人
    follower_counter = db.Column(db.Integer, nullable = False, default = 0)
    #自分がフォローした人
    followee_counter = db.Column(db.Integer, nullable = False, default = 0)
    #リレーション設定(一対多)
    #lazy Trueで要求があるまでselectされない
    posts = db.relationship("Post", backref = "user", lazy = True)
    
    def get_id(self):
        return str(self.user_id)

class Post(db.Model):
    __tablename__ = "posts"

    post_id = db.Column(db.Integer, primary_key = True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.user_id"), nullable = True)
    body = db.Column(db.String(250), nullable = False)
    media_url = db.Column(db.String(300), nullable = True)
    like_counter = db.Column(db.Integer, nullable = False, default = 0)
    #ブーリアン型True or False True=コメント
    comment_counter = db.Column(db.Integer, nullable = False, default = 0)

    #親投稿ID
    parent_post_id = db.Column(db.Integer, db.ForeignKey("posts.post_id"), nullable = True)

    #Post内でposts.post_idを参照しているカラムを探し出して参照先のpost_idが親であると定義する.backref childrenで参照先のpost_idからから見た参照元をchildren要素で検索できる
    #remote_side=[親]で自己参照リレーションを定義する
    #SQLAlchemyに「どちら側がリモート(参照先)か」を明示するもの
    #db.ForeignKey("posts.post_id")により自動で自己参照
    parent_post = db.relationship("Post", remote_side = [post_id], backref = "children")

    created_at = db.Column(db.DateTime, nullable = False, default = func.now())

class Like(db.Model):
    __tablename__ = "likes"

    like_id = db.Column(db.Integer, primary_key = True)
    #いいねしたポスト
    post_id = db.Column(db.Integer, db.ForeignKey("posts.post_id"), nullable = False)
    user_id = db.Column(db.Integer, db.ForeignKey("users.user_id"), nullable = False)

    # 「いいねをしたユーザー」へのリレーションシップ
    liker = db.relationship("User", foreign_keys=[user_id], backref="given_likes")
    #　いいねをされたポストへのリレーションシップ
    liked_post = db.relationship("Post", foreign_keys=[post_id], backref="post_likes")


class Follow(db.Model):
    __tablename__ = "follows"

    follow_id = db.Column(db.Integer, primary_key = True)
    #フォローした人
    #ondelete="CASECADE"で参照先が削除されたら自動で削除される
    follower_id = db.Column(db.Integer, db.ForeignKey("users.user_id", ondelete="CASCADE"), nullable = False)
    #フォローされた人
    followee_id = db.Column(db.Integer, db.ForeignKey("users.user_id", ondelete="CASCADE"), nullable = False)
    # passive_deletes=TrueでUser が削除されるときや Follow オブジェクトを削除するときに、親側のコレクションを通して外部キーを更新しようとしないで、直接削除されるようになる
    follower = db.relationship("User", foreign_keys=[follower_id], backref=db.backref("followers",order_by="Follow.follow_id.desc()", passive_deletes=True))
    followee = db.relationship("User", foreign_keys=[followee_id], backref=db.backref("followees",order_by="Follow.follow_id.desc()", passive_deletes=True))

















#ログイン判定--------------------------------------------------------------
@login_manager.user_loader
def load_user(user_id):
    #ここでget_id(self)で保存したクッキーを参照
    return User.query.get(int(user_id))


#投稿表示ページ関連--------------------------------------------------------



#トップページ
@app.route("/", methods = ["GET"])
def start():
    if current_user.is_authenticated:
        profile_img = current_user.profile_img
    else:
        profile_img = None
    return render_template("index.html",profile_img = profile_img)

#投稿詳細ページ

@app.route("/<int:post_id>/read_more", methods=["GET"])
def read_more(post_id) :
    #ユーザーがログインしているか
    current_user_check = None
    if current_user.is_authenticated:
        current_user_check = current_user.user_id
    
    already_like = False
    parent_already_like = False
    post = Post.query.get(post_id) if Post.query.get(post_id) else None
    
    if post:
        #既にいいねされているか
        if db.session.query(Like.query.filter(Like.user_id == current_user_check, Like.post_id == post_id).exists()).scalar() == True :
            already_like = True
        #親投稿があるか
        parent_post_id = None
        if post.parent_post_id :
            parent_post_id = post.parent_post_id
        #親投稿に既にいいねされているか
        if db.session.query(Like.query.filter(Like.user_id == current_user_check, Like.post_id == parent_post_id).exists()).scalar() == True :
            parent_already_like = True
        return render_template("read-more.html", post = post, already_like = already_like, parent_already_like = parent_already_like)
    return render_template("read-more.html", post = None, already_like = None, parent_already_like = None)

#自分の投稿管理ページ
@app.route("/user_page/<string:user_name>")
def user_page(user_name):
    user = User.query.filter_by (user_name = user_name).first()
    follow_ck = 0
    if current_user.is_authenticated and user:
        if db.session.query(Follow.query.filter(and_(Follow.followee_id == user.user_id, Follow.follower_id == current_user.user_id)).exists()).scalar() == True:
            follow_ck = 1
    return render_template("user-page.html", len = len, user = user, follow_ck = follow_ck)

#ユーザーフォロー表示ページ
@app.route("/follow/<string:user_name>")
def follow_page(user_name):
    # request.args.get()でURLパラメーターを受け取る
    URLvalue = request.args.get("value", default=0,type=int)
    user = User.query.filter_by(user_name = user_name).first()
    return render_template("follow.html", user = user, value = URLvalue)

#検索ページ
@app.route("/search")
def search():
    return render_template("search.html")




#投稿表示用エンドポイント(js)----------------------------------------------

def post_dict(posts, this_user_id = -999):
    current_user_check = None
    if current_user.is_authenticated:
        current_user_check = current_user.user_id
    return [{
        "post_id": post.post_id,
        "user_name": post.user.user_name if post.user else "",
        "nick_name": post.user.nick_name if post.user else "",
        "body": post.body,
        "user_id": post.user_id,
        "media_url": post.media_url,
        "like_counter": post.like_counter,
        "comment_counter": post.comment_counter,
        "parent_post_id": post.parent_post_id,
        "created_at": post.created_at.strftime("%Y %b %d %H:%M"),
        "profile_img": post.user.profile_img,
        "like_counter": post.like_counter,
        "like_checker": Like.query.filter(and_(
            Like.post_id == post.post_id,
            Like.user_id == this_user_id
            )).with_entities(Like.like_id).scalar()
            if ((db.session.query(Like.query.filter(and_(
                Like.post_id == post.post_id,
                Like.user_id == this_user_id)).with_entities(Like.like_id).exists()).scalar() == True) and this_user_id is not None ) else False,
        "already_like": True if (db.session.query(Like.query.filter(Like.user_id == current_user_check, Like.post_id == post.post_id).exists()).scalar() == True) else False
    } for post in posts]#jsから受け取った情報がリスト型のためループ代入


@app.route("/data/posts", methods=['GET', 'POST'])
def data_posts():
    limit = 8
    #or_,and_でフィルター複数指定
    #or_の場合はfilter_byではなくfilterを使用
    #order_byで並べ替えdescで降順
    if request.method == "POST":
        try:
            data = request.get_json()
            id_pointer = int(data["id_pointer"])
            posts = Post.query.filter(and_(Post.parent_post_id.is_(None), Post.user_id != -1, Post.post_id < id_pointer)).order_by(desc(Post.post_id)).limit(limit)
            #リスト内包表記[式 for 変数 in イテラブル]
            posts_list = post_dict(posts)
            #jsonifyでjson形式に変換
            return jsonify(posts_list)
        except Exception as e:
            return jsonify({"error": str(e)})
    elif request.method == "GET":
        try:
            posts = Post.query.filter(and_(Post.parent_post_id.is_(None), Post.user_id != -1)).order_by(desc(Post.post_id)).limit(limit)
            #リスト内包表記[式 for 変数 in イテラブル]
            posts_list = post_dict(posts)
            #jsonifyでjson形式に変換
            return jsonify(posts_list)
        except Exception as e:
            return jsonify({"error": str(e)})

@app.route("/data/reply", methods = ["GET", "POST"])
def data_reply():
    if request.method == "POST":
        current_id = -999
        if current_user.is_authenticated:
            current_id = current_user.user_id
        #dataが辞書型なので比較ができない
        data = request.get_json()
        read_more_post_id_js = data["read_more_post_id_js"]
        if db.session.query(Post.query.filter(Post.parent_post_id == read_more_post_id_js).exists()).scalar() == True:
            # (Post.user_id != current_id).asc()でユーザーIDがカレントユーザーと一致しないポストを一致するポストの次にソート
            posts = Post.query.filter_by(parent_post_id = read_more_post_id_js).order_by((Post.user_id != current_id).asc(), desc(Post.like_counter), desc(Post.post_id)).all()
        else:
            return jsonify({"url": f"/{read_more_post_id_js}/read_more"})
        
        try:
        #.get_jsonが辞書型を返すため、json.loadsは不要
        # read_more_post_id = json.loads(read_more_post_id_js)
            if not posts:
                posts = {"post_id": -1 }
            dict_posts = post_dict(posts)
            return jsonify(dict_posts)
        except Exception as e:
            import sys
            import traceback
            # スタックトレースをコンソール(サーバーの標準エラー出力)に表示
            traceback.print_exc(file=sys.stderr)
            
            # エラー内容をわかりやすく返す
            return jsonify({"error": str(e)})

@app.route("/data/user_posts", methods = ["GET", "POST"])
def data_user_posts():
    limit = 6
    if request.method == "POST":
        try:
            json_data = request.get_data()
            data = json.loads(json_data.decode("utf-8"))
            id_pointer = data.get("id_pointer")
            if id_pointer is None:
                try:
                    user_page_user_id = data["user_page_user_id"]
                    posts = Post.query.filter_by(user_id = user_page_user_id).order_by(desc(Post.post_id)).limit(limit)
                    dict_posts = post_dict(posts)
                    return jsonify(dict_posts)
                except Exception as e:
                    return jsonify({"error": str(e)})
            elif id_pointer:
                try:
                    user_page_user_id = data["user_page_user_id"]
                    posts = Post.query.filter(and_(Post.user_id == user_page_user_id, Post.post_id < id_pointer)).order_by(desc(Post.post_id)).limit(limit)
                    dict_posts = post_dict(posts)
                    return jsonify(dict_posts)
                except Exception as e:
                    return jsonify({"error": str(e)})
        except Exception as e:
                    return jsonify({"error": str(e)})
        

@app.route("/data/user_likes", methods = ["GET", "POST"])
def data_user_likes():
    limit = 6
    if request.method == "POST":
        try:
            json_data = request.get_data()
            data = json.loads(json_data.decode("utf-8"))
            id_pointer = data.get("id_pointer")
            if id_pointer is None:
                try:
                    user_page_user_id = data["user_page_user_id"]
                    posts = Post.query.join(Like, Like.post_id == Post.post_id).filter(Like.user_id == user_page_user_id).order_by(desc(Like.like_id)).limit(limit)
                    dict_posts = post_dict(posts, user_page_user_id)
                    return jsonify(dict_posts)
                except Exception as e:
                    return jsonify({"error": str(e)})
            elif id_pointer:
                try:
                    user_page_user_id = data["user_page_user_id"]
                    posts = Post.query.join(Like, Like.post_id == Post.post_id).filter(and_(Like.user_id == user_page_user_id, Like.like_id < id_pointer)).order_by(desc(Like.like_id)).limit(limit)
                    dict_posts = post_dict(posts, user_page_user_id)
                    return jsonify(dict_posts)
                except Exception as e:
                    return jsonify({"error": str(e)})
        except Exception as e:
                    return jsonify({"error": str(e)})
    
@app.route("/data/followees_post", methods = ["GET", "POST"])
def data_followees_post():
    limit = 8
    if request.method == "GET":
        if current_user.is_authenticated:
            try:
                posts = Post.query.join(Follow, Follow.followee_id == Post.user_id).filter(Follow.follower_id == current_user.user_id).order_by(Post.post_id.desc()).limit(limit)
                dict_posts = post_dict(posts)
                return jsonify(dict_posts)
            except Exception as e:
                return jsonify({"error": str(e)})
    if request.method == "POST":
        if current_user.is_authenticated:
            try:
                data = request.get_json()
                id_pointer = int(data["id_pointer"])
                posts = Post.query.join(Follow, Follow.followee_id == Post.user_id).filter(and_(Follow.follower_id == current_user.user_id, Post.post_id < id_pointer)).order_by(Post.post_id.desc()).limit(limit)
                dict_posts = post_dict(posts)
                return jsonify(dict_posts)
            except Exception as e:
                return jsonify({"error": str(e)})



def followee_dict(followees):
    return[
        {
            "user_id": followee.followee.user_id,
            "nick_name": followee.followee.nick_name,
            "user_name": followee.followee.user_name,
            "profile_img": followee.followee.profile_img,
            "profile_text": followee.followee.profile_text
        } for followee in followees
    ]

#親ユーザーがフォローしているユーザー表示エンドポイント
@app.route("/data/user_followees", methods = ["GET", "POST"])
def data_user_followees():
    if request.method == "POST":
        try:
            data = request.get_json()
            follow_page_user_id = data["follow_page_user_id"]
            user = User.query.filter_by(user_id = follow_page_user_id).first()
            user_followees = user.followers
            user_followee = followee_dict(user_followees)
            return jsonify(user_followee)
        except Exception as e:
            return jsonify({"error": str(e)})

    elif request.method == "GET":
        try:
            current_followees = current_user.followers
            current_follwee = followee_dict(current_followees)
            return jsonify(current_follwee)
        except Exception as e:
            return jsonify({"error": str(e)})
        

def follower_dict(followers):
    return[
        {
            "user_id": follower.follower.user_id,
            "nick_name": follower.follower.nick_name,
            "user_name": follower.follower.user_name,
            "profile_img": follower.follower.profile_img,
            "profile_text": follower.follower.profile_text
        } for follower in followers
    ]

#親ユーザーのフォロワー表示エンドポイント
@app.route("/data/user_followers", methods = ["GET", "POST"])
def data_user_followers():
    if request.method == "POST":
        try:
            data = request.get_json()
            follow_page_user_id = data["follow_page_user_id"]
            user = User.query.filter_by(user_id = follow_page_user_id).first()
            user_followers = user.followees
            user_follower = follower_dict(user_followers)
            return jsonify(user_follower)
        except Exception as e:
            return jsonify({"error": str(e)})

    elif request.method == "GET":
        try:
            current_followers = current_user.followees
            current_follower = followee_dict(current_followers)
            return jsonify(current_follower)
        except Exception as e:
            return jsonify({"error": str(e)})


#検索エンドポイント
@app.route("/data/search_post", methods = ["GET", "POST"])
def data_search_post():
    limit = 8
    if request.method == "POST":
        try:
            data = request.get_json()
            id_pointer = data.get("id_pointer")
            if id_pointer is None :
                search_words = data["search"]
                # contains()でqueryのlikeを使える
                posts = Post.query.join(User, User.user_id == Post.user_id).filter(and_(Post.parent_post_id.is_(None), Post.user_id != -1, Post.post_id > 0, and_(*[or_(Post.body.contains(word), User.nick_name.contains(word)) for word in search_words]))).order_by(Post.post_id.desc()).limit(limit)
            elif id_pointer :
                
                search_words = data["search"]
                posts = Post.query.filter(and_(Post.parent_post_id.is_(None), Post.user_id != -1, Post.post_id > 0, Post.post_id < id_pointer, or_(*[Post.body.contains(word) for word in search_words]))).order_by(Post.post_id.desc()).limit(limit)
            dict_posts = post_dict(posts)
            return jsonify(dict_posts)
        except Exception as e:
            return jsonify({"error": str(e)})
        



#投稿作成エンドポイント---------------------------------------------------
@app.route("/data/create_post", methods = ["GET", "POST"])
def data_create_post():
    file_extension = ["jpg" , "jpeg" , "png" , "gif"]
    if request.method == "POST":
        if current_user.is_authenticated:
            try:
                user_id = current_user.user_id
                form_body = request.form.get("PostContent")
                #投稿に画像が含まれていた場合
                #"postMedia"が送られてきていない場合if request.files["postMedia"]ではエラーが起きる
                if ("PostMedia" in request.files):
                    post_media = request.files["PostMedia"]
                    if post_media.filename.split(".")[-1] in file_extension:
                        file_name = f"{current_user.user_id}_{datetime.now().strftime('%Y%m%d%H%M%S')}.{post_media.filename.split('.')[-1]}"
                        save_path = os.path.join(app.static_folder, "img/post_img", file_name)
                        post_media.save(save_path)
                    else:
                        file_name = None
                else:
                    file_name = None

                #親投稿に対するリプライだった場合
                if request.form.get("parent_post_id"):
                    parent_post_id = int(request.form.get("parent_post_id"))
                    parent_post = Post.query.get(parent_post_id)
                    if not parent_post:
                        return jsonify({"url": f"/{int(parent_post_id)}/read_more"})
                    
                    parent_post.comment_counter += 1

                else:
                    parent_post_id = None
            except Exception as e:#エラー内容をeに入れる
                return jsonify({"error": f"form.getエラー:{e}"})
            try:
                post = Post(user_id = user_id, body = form_body, media_url = file_name, parent_post_id = parent_post_id)
                db.session.add(post)
                db.session.commit()
                return jsonify({"error": "送信完了"})
            except Exception as e:
                return jsonify({"error": f"commitエラー:{e}"})
        else:
            return jsonify({"url": "/login"})
    elif request.method == "GET":
        return jsonify({"message": "Use POST to create a post"})

#likeカウントエンドポイント-----------------------------------------------------

@app.route("/data/like_count", methods = ["GET", "POST"])
def data_like_count():
    if request.method == "POST":
        try:
            if current_user.is_authenticated:
                data = request.get_data()
                # デコード
                json_data = json.loads(data.decode("utf-8"))
                post_id = int(json_data["post_id"])
                user_id = current_user.user_id
                post = Post.query.filter_by(post_id = post_id).first()
                #同じアカウントで一度いいねしていたらいいねを取り消す
                if db.session.query(Like.query.filter(Like.user_id == user_id, Like.post_id == post_id).exists()).scalar() == False:
                    like = Like(post_id = post_id, user_id = user_id)
                    db.session.add(like)
                    post.like_counter += 1
                    already_like = True
                else:
                    Like.query.filter_by(user_id = user_id, post_id = post_id).delete()
                    post.like_counter -= 1
                    already_like = False

                
                db.session.commit()
                return jsonify({"post_like": post.like_counter,"already_like": already_like})
            else:
                return jsonify({"url": "/login"})

        except Exception as e:
                return jsonify({"error": f"commitエラー:{e}"})


#followカウントエンドポイント
@app.route("/data/follow_count", methods = ["GET", "POST"])
def data_follow_count():
    if request.method == "POST":
        if current_user.is_authenticated:
            try:
                data = request.get_data()
                json_data = json_data = json.loads(data.decode("utf-8"))
                page_user_id = int(json_data["user-page-user-id"])
                followee = User.query.get(page_user_id)
                
                if db.session.query(Follow.query.filter(and_(Follow.followee_id == page_user_id, Follow.follower_id == current_user.user_id)).exists()).scalar() ==  True:
                    followee.follower_counter -= 1
                    current_user.followee_counter -= 1
                    Follow.query.filter(and_(Follow.followee_id == page_user_id, Follow.follower_id == current_user.user_id)).delete()
                    db.session.commit()
                    return jsonify({"result": "delete"})
                else :
                    followee.follower_counter += 1
                    current_user.followee_counter += 1
                    follow = Follow(followee_id = page_user_id, follower_id = current_user.user_id)
                    db.session.add(follow)
                    db.session.commit()
                    return jsonify({"result": "add"})
            except Exception as e:
                return jsonify({"error": f"commitエラー:{e}"})
        
        else :
            return jsonify({"url": "/login"})

#アカウント作成ページ------------------------------------------------------
@app.route("/create-account", methods = ["GET", "POST"])
def create_account():
    file_extension = ["jpg" , "jpeg" , "png" , "gif"]
    users = User.query.all()
    invalid_usernames = [""]
    if request.method == "POST" :

        user_name = request.form.get("user_name")
        #ユーザー名のバリデーション
        if len(user_name) > 50 :
            return render_template("create-account.html", result = "ユーザー名が長すぎます")
        if (user_name in invalid_usernames) or (re.fullmatch(r'[A-Za-z0-9_]+', user_name) == None):
            return render_template("create-account.html", result = "そのユーザー名は使用できません")
        
        #ユーザ名の重複チェック
        if User.query.filter(User.user_name == user_name).first():
            return render_template("create-account.html", result = "そのユーザー名は既に使用されています")
        
        nick_name = request.form.get("nick_name")
        if len(nick_name) > 50 :
            return render_template("create-account.html", result = "ニックネームが長すぎます")

        #チェッククリアでユーザー情報の登録
        password = request.form.get("password")
        if re.fullmatch(r'[A-Za-z0-9]+', password) == None:
            return render_template("create-account.html", result = "そのパスワードは使用できません([A-Z][a-z][0-9]を使用してください)")
        hash_salt = secrets.token_hex(4)
        password_hash = hashlib.sha256((password + hash_salt).encode()).hexdigest()

        #img取得と保存
        media_file = request.files["img"]
        if media_file:
            if media_file.filename.split(".")[-1] in file_extension:
                file_name = hashlib.md5((user_name).encode()).hexdigest() +"."+  media_file.filename.split(".")[-1]
                # 指定したパスにファイル名file_nameで保存
                save_path = os.path.join(app.static_folder, "img/profile_img", file_name)
                media_file.save(save_path)
            else:
                return render_template("create-account.html", result = "その形式の画像は使用できません", users = users)
        else:
            file_name = "default_icon.png"

        users = User(
            user_name = user_name,
            nick_name = nick_name,
            password_hash = password_hash,
            hash_salt = hash_salt,
            profile_img = file_name
            )

        db.session.add(users)
        db.session.commit()
        return redirect("/login")
    elif request.method == "GET" :
        return render_template("create-account.html")
    
#アカウント更新エンドポイント
@app.route("/data/update", methods=["GET","POST"])
def data_update():
    if request.method == "POST":
        try:
            user = User.query.filter_by(user_id = current_user.user_id).first()
            response = {}

            # レスポンス取得
            nick_name = request.form.get("nick-name")
            profile_text = request.form.get("profile-text")
            img = request.files.get("img")
            
            # 追加
            if nick_name and len(nick_name) <= 50 :
                response["nick_name"] = nick_name
                user.nick_name = nick_name
            if profile_text and len(profile_text) <= 250 :
                response["profile_text"] = profile_text
                user.profile_text = profile_text
            if img:
                #画像削除
                if user.profile_img != "default_icon.png":
                    file_path = os.path.join(app.static_folder, "img/profile_img", user.profile_img)
                    if file_path == True:
                        os.remove(file_path)
                # 画像保存
                file_name = hashlib.md5((user.user_name).encode()).hexdigest() +"."+  img.filename.split(".")[-1]
                save_path = os.path.join(app.static_folder, "img/profile_img", file_name)
                img.save(save_path)
                user.profile_img = file_name
            db.session.commit()
            return jsonify({"url": response})
        except Exception as e:
            return jsonify({"error": str(e)})
    return render_template("create-account.html")


#ログイン/ログアウトページ--------------------------------------------------
@app.route("/login", methods=["GET", "POST"])
def login():
    lock_user_list = ["NotFound"]
    if request.method == "POST":
        user_name = request.form.get("user_name")
        password = request.form.get("password")
        user = User.query.filter_by(user_name = user_name).first()
        #ユーザー検索
        if (not user) or (user_name in lock_user_list):
            return render_template("login.html", result = "ユーザーが見つかりません")
        
        hash_salt = user.hash_salt
        password_hash = hashlib.sha256((password + hash_salt).encode()).hexdigest()
        #パスワードチェック
        if password_hash == user.password_hash:
            login_user(user)
            return redirect("/")
        else :
            return render_template("login.html", result = "ユーザー名またはパスワードが違います")
        
    elif request.method == "GET" :

        return render_template("login.html", result = "login")
    
@app.route("/logout")
@login_required
def logout():
    #ログアウト
    logout_user()
    return redirect("/")


#データ削除関連ページ------------------------------------------------------

#ユーザー削除ページ
@app.route("/<int:user_id>/delete_user")
def delete_user(user_id):
    curent_id = -999
    if current_user.is_authenticated:
        curent_id = current_user.user_id

    if curent_id == user_id:
        user = User.query.get(user_id)
        if user:

            
            #プロフィール画像削除
            if user.profile_img != "default_icon.png":
                file_path = os.path.join(app.static_folder, "img/profile_img", user.profile_img)
                if file_path == True:
                    os.remove(file_path)
            posts = Post.query.filter(Post.user_id == user_id)
            #ユーザー投稿削除
            for post in posts:
                post.user_id = -1
            #like削除
            if db.session.query(Like.query.filter(Like.user_id == user_id).exists()).scalar() == True:
                likes = Like.query.filter_by(user_id = user_id).all()
                for like in likes:
                    Post.query.filter_by(post_id = like.post_id).first().like_counter -= 1
                Like.query.filter_by(user_id = user_id).delete()

            #フォロー関係削除
            if db.session.query(Follow.query.filter(Follow.follower_id == user_id).exists()).scalar() == True:
                followees = Follow.query.filter(Follow.follower_id == user_id)
                if followees :
                    for follow in followees:
                        follow.followee.follower_counter -= 1
                followers = Follow.query.filter(Follow.followee_id == user_id)
                if followers :
                    for follow in followers:
                        follow.follower.followee_counter -= 1
            db.session.delete(user)
            db.session.commit()
            return redirect("/")
    return redirect("/")

#投稿削除ページ
@app.route("/<int:post_id>/delete_post")

def delete_post(post_id):
    post = Post.query.get(post_id)
    curent_id = -999
    if current_user.is_authenticated:
        curent_id = current_user.user_id
    if post.user_id == curent_id:
        if db.session.query(Like.query.filter(Like.post_id == post_id).exists()).scalar() == True:
            Like.query.filter_by(post_id = post_id).delete()
        if post.media_url is not None:
            file_path = os.path.join(app.static_folder, "img/post_img", post.media_url)
            os.remove(file_path)
        if post.parent_post_id is not None:
            parent_post = post.parent_post
            parent_post.comment_counter -= 1
        db.session.delete(post)
        db.session.commit()
        if post.parent_post_id is not None:
            return redirect(f"/{ parent_post.post_id }/read_more")
    return redirect(request.referrer)

