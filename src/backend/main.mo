import List "mo:core/List";
import Array "mo:core/Array";
import Map "mo:core/Map";
import Order "mo:core/Order";
import Iter "mo:core/Iter";
import Set "mo:core/Set";
import Blob "mo:core/Blob";
import Text "mo:core/Text";
import Timer "mo:core/Timer";
import VarArray "mo:core/VarArray";
import Time "mo:core/Time";
import Nat "mo:core/Nat";
import Int "mo:core/Int";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import AccessControl "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";

actor {
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  public type Category = {
    categoryId : Nat;
    name : Text;
    description : Text;
  };

  public type Product = {
    productId : Nat;
    name : Text;
    description : Text;
    price : Nat; // Price for simplicity
    imageUrl : Text;
    categoryId : Nat;
    isFeatured : Bool;
  };

  public type CartItem = {
    productId : Nat;
    quantity : Nat;
  };

  public type Order = {
    orderId : Nat;
    userId : Principal;
    items : [CartItem];
    totalAmount : Nat;
    shippingName : Text;
    shippingAddress : Text;
    shippingPhone : Text;
    timestamp : Time.Time;
  };

  func compareByTimestamp(order1 : Order, order2 : Order) : Order.Order {
    Int.compare(order1.timestamp, order2.timestamp);
  };

  public type Cart = {
    items : [CartItem];
    lastUpdated : Time.Time;
  };

  public type OrderStatus = {
    #pending;
    #processed;
    #shipped;
    #delivered;
  };

  public type CartInput = {
    items : [CartItem];
    lastUpdated : Time.Time;
  };

  public type ProductInput = {
    productId : ?Nat;
    name : Text;
    description : Text;
    price : Nat;
    imageUrl : Text;
    categoryId : Nat;
    isFeatured : Bool;
  };

  let products = Map.empty<Nat, Product>();
  let categories = Map.empty<Nat, Category>();
  let carts = Map.empty<Principal, Cart>();
  let orders = Map.empty<Nat, Order>();
  var nextProductId = 1;
  var nextCategoryId = 1;
  var nextOrderId = 1;
  var cartCleanupTimerId : ?Timer.TimerId = null;

  public shared ({ caller }) func addProduct(input : ProductInput) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can add products");
    };

    let productId = switch (input.productId) {
      case (?id) { id };
      case (null) {
        let newId = nextProductId;
        nextProductId += 1;
        newId;
      };
    };

    let product : Product = {
      productId;
      name = input.name;
      description = input.description;
      price = input.price;
      imageUrl = input.imageUrl;
      categoryId = input.categoryId;
      isFeatured = input.isFeatured;
    };

    products.add(productId, product);
    productId;
  };

  public shared ({ caller }) func deleteProduct(productId : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can delete products");
    };
    products.remove(productId);
  };

  public query ({ caller }) func getProducts() : async [Product] {
    products.values().toArray();
  };

  public query ({ caller }) func getProduct(productId : Nat) : async ?Product {
    products.get(productId);
  };

  public shared ({ caller }) func createCategory(name : Text, description : Text) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can create categories");
    };

    let categoryId = nextCategoryId;
    nextCategoryId += 1;

    let category : Category = {
      categoryId;
      name;
      description;
    };

    categories.add(categoryId, category);
    categoryId;
  };

  public query ({ caller }) func getCategories() : async [Category] {
    categories.values().toArray();
  };

  public shared ({ caller }) func updateCart(cartInput : CartInput) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can update cart");
    };

    let cart : Cart = {
      items = cartInput.items;
      lastUpdated = Time.now();
    };

    carts.add(caller, cart);
  };

  public query ({ caller }) func getCart() : async ?Cart {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can get cart");
    };
    carts.get(caller);
  };

  public shared ({ caller }) func clearCart() : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can clear cart");
    };
    carts.remove(caller);
  };

  public shared ({ caller }) func placeOrder(cart : Cart, shippingName : Text, shippingAddress : Text, shippingPhone : Text) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can place orders");
    };

    if (cart.items.size() == 0) {
      Runtime.trap("Cart is empty");
    };

    let totalAmount = cart.items.foldLeft(0, func(acc, item) { acc + item.quantity * getProductPrice(item.productId) });

    let order : Order = {
      orderId = nextOrderId;
      userId = caller;
      items = cart.items;
      totalAmount;
      shippingName;
      shippingAddress;
      shippingPhone;
      timestamp = Time.now();
    };

    orders.add(nextOrderId, order);
    nextOrderId += 1;
    carts.remove(caller);
    order.orderId;
  };

  func getProductPrice(productId : Nat) : Nat {
    switch (products.get(productId)) {
      case (?product) { product.price };
      case (null) { Runtime.trap("Product not found") };
    };
  };

  public query ({ caller }) func getUserOrders() : async [Order] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view orders");
    };
    orders.toArray().map(func((_, order)) { order }).filter(func(order) { order.userId == caller }).sort(compareByTimestamp);
  };

  public query ({ caller }) func getOrder(orderId : Nat) : async ?Order {
    switch (orders.get(orderId)) {
      case (?order) {
        // Allow access if caller is the order owner OR an admin
        if (caller != order.userId and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Can only view your own orders");
        };
        ?order;
      };
      case (null) { null };
    };
  };

  public query ({ caller }) func getFeaturedProducts() : async [Product] {
    let featured = products.values().toArray().filter(func(product) { product.isFeatured });
    featured;
  };

  public query ({ caller }) func getCartItem(productId : Nat) : async ?Product {
    products.get(productId);
  };

  public query ({ caller }) func getCategory(categoryId : Nat) : async ?Category {
    categories.get(categoryId);
  };

  public query ({ caller }) func getProductsByCategory(categoryId : Nat) : async [Product] {
    let filtered = products.values().toArray().filter(func(product) { product.categoryId == categoryId });
    filtered;
  };
};
